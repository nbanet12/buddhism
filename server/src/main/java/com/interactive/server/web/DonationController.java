package com.interactive.server.web;

import com.interactive.server.domain.Donation;
import com.interactive.server.repo.DonationRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/donations")
public class DonationController {
    private final DonationRepository repo;

    public DonationController(DonationRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public Donation create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CreateDonationRequest req) {
        UUID userId = jwt != null ? safeUuidOrNull(jwt.getSubject()) : null;
        long amount = req.amount() != null && req.amount() > 0 ? req.amount() : 0L;
        Donation donation = new Donation(userId, amount);
        donation.setCurrency(req.currency());
        donation.setMethod(req.method());
        donation.setNote(req.note());
        return repo.save(donation);
    }

    @GetMapping("/mine")
    public List<Donation> mine(@AuthenticationPrincipal Jwt jwt) {
        UUID userId = safeUuid(jwt.getSubject());
        return repo.findTop50ByUserIdOrderByCreatedAtDesc(userId);
    }

    private static UUID safeUuid(String s) {
        UUID id = safeUuidOrNull(s);
        if (id == null) {
            throw new IllegalArgumentException("user id must be UUID (JWT sub)");
        }
        return id;
    }

    private static UUID safeUuidOrNull(String s) {
        if (s == null || s.isBlank()) return null;
        try {
            return UUID.fromString(s);
        } catch (Exception e) {
            return null;
        }
    }

    public record CreateDonationRequest(
            Long amount,
            @NotBlank String currency,
            String method,
            String note
    ) {}
}
