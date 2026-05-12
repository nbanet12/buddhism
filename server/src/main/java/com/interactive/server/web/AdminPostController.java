package com.interactive.server.web;

import com.interactive.server.domain.AdminPost;
import com.interactive.server.repo.AdminPostRepository;
import com.interactive.server.service.AdminGuard;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/posts")
public class AdminPostController {
    private final AdminPostRepository repo;
    private final AdminGuard guard;

    public AdminPostController(AdminPostRepository repo, AdminGuard guard) {
        this.repo = repo;
        this.guard = guard;
    }

    @GetMapping
    public List<AdminPost> list(@RequestParam(defaultValue = "news") String category) {
        return repo.findTop50ByCategoryOrderByCreatedAtDesc(category);
    }

    @PostMapping
    public AdminPost create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CreateAdminPostRequest req) {
        if (jwt == null || !guard.isAdmin(jwt)) throw new ForbiddenException();
        UUID authorId = safeUuid(jwt.getSubject());
        return repo.save(new AdminPost(req.category(), req.title(), req.body(), authorId));
    }

    @PutMapping("/{id}")
    public AdminPost update(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id, @Valid @RequestBody UpdateAdminPostRequest req) {
        if (jwt == null || !guard.isAdmin(jwt)) throw new ForbiddenException();
        AdminPost post = repo.findById(id).orElseThrow(NotFoundException::new);
        post.setTitle(req.title());
        post.setBody(req.body());
        return repo.save(post);
    }

    private static UUID safeUuid(String s) {
        try {
            return UUID.fromString(s);
        } catch (Exception e) {
            throw new IllegalArgumentException("user id must be UUID (JWT sub)");
        }
    }

    public record CreateAdminPostRequest(
            @NotBlank String category,
            @NotBlank String title,
            @NotBlank String body
    ) {}

    public record UpdateAdminPostRequest(
            @NotBlank String title,
            @NotBlank String body
    ) {}

    @ResponseStatus(code = org.springframework.http.HttpStatus.FORBIDDEN)
    static class ForbiddenException extends RuntimeException {}

    @ResponseStatus(code = org.springframework.http.HttpStatus.NOT_FOUND)
    static class NotFoundException extends RuntimeException {}
}

