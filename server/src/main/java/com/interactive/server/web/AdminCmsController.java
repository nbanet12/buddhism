package com.interactive.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.interactive.server.service.AdminGuard;
import com.interactive.server.service.CmsDocumentService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/cms")
public class AdminCmsController {
    private final CmsDocumentService documents;
    private final AdminGuard guard;

    public AdminCmsController(CmsDocumentService documents, AdminGuard guard) {
        this.documents = documents;
        this.guard = guard;
    }

    @GetMapping("/foundation")
    public JsonNode foundation(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return documents.getJson(CmsDocumentService.KEY_FOUNDATION);
    }

    @PutMapping("/foundation")
    public JsonNode updateFoundation(@AuthenticationPrincipal Jwt jwt, @RequestBody JsonNode body) {
        requireAdmin(jwt);
        return documents.saveJson(CmsDocumentService.KEY_FOUNDATION, body);
    }

    @GetMapping("/sponsors")
    public JsonNode sponsors(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return documents.getJson(CmsDocumentService.KEY_SPONSORS);
    }

    @PutMapping("/sponsors")
    public JsonNode updateSponsors(@AuthenticationPrincipal Jwt jwt, @RequestBody JsonNode body) {
        requireAdmin(jwt);
        return documents.saveJson(CmsDocumentService.KEY_SPONSORS, body);
    }

    @GetMapping("/training")
    public JsonNode training(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return documents.getJson(CmsDocumentService.KEY_TRAINING);
    }

    @PutMapping("/training")
    public JsonNode updateTraining(@AuthenticationPrincipal Jwt jwt, @RequestBody JsonNode body) {
        requireAdmin(jwt);
        return documents.saveJson(CmsDocumentService.KEY_TRAINING, body);
    }

    @GetMapping("/site-images")
    public JsonNode siteImages(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return documents.getJson(CmsDocumentService.KEY_SITE_IMAGES);
    }

    @PutMapping("/site-images")
    public JsonNode updateSiteImages(@AuthenticationPrincipal Jwt jwt, @RequestBody JsonNode body) {
        requireAdmin(jwt);
        return documents.saveJson(CmsDocumentService.KEY_SITE_IMAGES, body);
    }

    @GetMapping("/footer")
    public JsonNode footer(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return documents.getJson(CmsDocumentService.KEY_FOOTER);
    }

    @PutMapping("/footer")
    public JsonNode updateFooter(@AuthenticationPrincipal Jwt jwt, @RequestBody JsonNode body) {
        requireAdmin(jwt);
        return documents.saveJson(CmsDocumentService.KEY_FOOTER, body);
    }

    private void requireAdmin(Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
    }
}
