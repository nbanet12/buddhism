package com.interactive.server.web;

import com.interactive.server.service.AdminGuard;
import com.interactive.server.service.ScrapedNewsService;
import com.interactive.server.web.dto.ScrapedNewsDetailResponse;
import com.interactive.server.web.dto.ScrapedNewsListResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/press-articles")
public class AdminScrapedNewsController {
    private final ScrapedNewsService news;
    private final AdminGuard guard;

    public AdminScrapedNewsController(ScrapedNewsService news, AdminGuard guard) {
        this.news = news;
        this.guard = guard;
    }

    @GetMapping
    public ScrapedNewsListResponse list(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "30") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String q
    ) {
        requireAdmin(jwt);
        String query = resolveSearchQuery(search, q);
        return news.adminList(page, size, query);
    }

    @GetMapping("/{id}")
    public ScrapedNewsDetailResponse getById(@AuthenticationPrincipal Jwt jwt, @PathVariable String id) {
        requireAdmin(jwt);
        return news.getById(id);
    }

    @PostMapping
    public ScrapedNewsDetailResponse create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PressArticleUpsertRequest req
    ) {
        requireAdmin(jwt);
        return news.createSiteArticle(req.toPayload());
    }

    @PutMapping("/{id}")
    public ScrapedNewsDetailResponse update(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String id,
            @Valid @RequestBody PressArticleUpsertRequest req
    ) {
        requireAdmin(jwt);
        return news.updateArticle(id, req.toPayload());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable String id) {
        requireAdmin(jwt);
        news.deleteArticle(id);
    }

    private void requireAdmin(Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
    }

    private static String resolveSearchQuery(String search, String legacyQ) {
        if (search != null && !search.isBlank()) {
            return search.trim();
        }
        if (legacyQ != null && !legacyQ.isBlank()) {
            return legacyQ.trim();
        }
        return null;
    }

    public record PressArticleUpsertRequest(
            @NotBlank String title,
            String subheading,
            String description,
            String authorName,
            String publishedAt,
            String thumbnailUrl,
            String bodyHtml
    ) {
        ScrapedNewsService.PressArticlePayload toPayload() {
            return new ScrapedNewsService.PressArticlePayload(
                    title,
                    subheading,
                    description,
                    authorName,
                    publishedAt,
                    thumbnailUrl,
                    bodyHtml
            );
        }
    }
}
