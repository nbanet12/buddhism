package com.interactive.server.web;

import com.interactive.server.service.AdminGuard;
import com.interactive.server.service.BoardPostService;
import com.interactive.server.web.dto.BoardPostResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/posts")
public class AdminPostController {
    private final BoardPostService posts;
    private final AdminGuard guard;

    public AdminPostController(BoardPostService posts, AdminGuard guard) {
        this.posts = posts;
        this.guard = guard;
    }

    @GetMapping
    public List<BoardPostResponse> list(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "news") String category
    ) {
        requireAdmin(jwt);
        return posts.list(category);
    }

    @PostMapping
    public BoardPostResponse create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateBoardPostRequest req
    ) {
        requireAdmin(jwt);
        UUID authorId = safeUuid(jwt.getSubject());
        return posts.create(
                req.category(),
                new BoardPostService.BoardPostUpsert(
                        req.title(),
                        req.body(),
                        req.author(),
                        req.date(),
                        req.views(),
                        req.pinned()
                ),
                authorId
        );
    }

    @PutMapping("/{id}")
    public BoardPostResponse update(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateBoardPostRequest req
    ) {
        requireAdmin(jwt);
        return posts.update(
                id,
                new BoardPostService.BoardPostUpsert(
                        req.title(),
                        req.body(),
                        req.author(),
                        req.date(),
                        req.views(),
                        req.pinned()
                )
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        requireAdmin(jwt);
        posts.delete(id);
    }

    private void requireAdmin(Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
    }

    private static UUID safeUuid(String s) {
        try {
            return UUID.fromString(s);
        } catch (Exception e) {
            return null;
        }
    }

    public record CreateBoardPostRequest(
            @NotBlank String category,
            @NotBlank String title,
            @NotBlank String body,
            String author,
            String date,
            Integer views,
            Boolean pinned
    ) {}

    public record UpdateBoardPostRequest(
            @NotBlank String title,
            @NotBlank String body,
            String author,
            String date,
            Integer views,
            Boolean pinned
    ) {}
}
