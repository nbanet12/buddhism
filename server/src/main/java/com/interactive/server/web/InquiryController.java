package com.interactive.server.web;

import com.interactive.server.domain.Inquiry;
import com.interactive.server.repo.InquiryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {
    private final InquiryRepository repo;

    public InquiryController(InquiryRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public Inquiry create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CreateInquiryRequest req) {
        UUID userId = jwt != null ? safeUuid(jwt.getSubject()) : null;
        Inquiry inquiry = new Inquiry(userId, req.subject(), req.message());
        inquiry.setName(req.name());
        inquiry.setPhone(req.phone());
        inquiry.setEmail(req.email());
        return repo.save(inquiry);
    }

    @GetMapping("/mine")
    public List<Inquiry> mine(@AuthenticationPrincipal Jwt jwt) {
        UUID userId = safeUuid(jwt.getSubject());
        return repo.findTop50ByUserIdOrderByCreatedAtDesc(userId);
    }

    private static UUID safeUuid(String s) {
        try {
            return UUID.fromString(s);
        } catch (Exception e) {
            throw new IllegalArgumentException("user id must be UUID (JWT sub)");
        }
    }

    public record CreateInquiryRequest(
            String name,
            String phone,
            String email,
            @NotBlank String subject,
            @NotBlank String message
    ) {}
}

