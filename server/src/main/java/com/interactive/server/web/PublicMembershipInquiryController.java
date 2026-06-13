package com.interactive.server.web;

import com.interactive.server.domain.MembershipInquiry;
import com.interactive.server.repo.MembershipInquiryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/public/membership-inquiries")
public class PublicMembershipInquiryController {
    private final MembershipInquiryRepository repo;

    public PublicMembershipInquiryController(MembershipInquiryRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public MembershipInquiryResponse create(@Valid @RequestBody CreateMembershipInquiryRequest req) {
        MembershipInquiry row = new MembershipInquiry(
                trim(req.organizationName()),
                trim(req.representativeName()),
                trim(req.phone())
        );
        row.setDharmaName(blankToNull(req.dharmaName()));
        row.setEmail(blankToNull(req.email()));
        row.setBranch(blankToNull(req.branch()));
        row.setAddress(blankToNull(req.address()));
        row.setMessage(blankToNull(req.message()));
        MembershipInquiry saved = repo.save(row);
        return MembershipInquiryResponse.from(saved);
    }

    private static String trim(String value) {
        if (value == null) return "";
        return value.trim();
    }

    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public record CreateMembershipInquiryRequest(
            @NotBlank String organizationName,
            @NotBlank String representativeName,
            String dharmaName,
            @NotBlank String phone,
            String email,
            String branch,
            String address,
            String message
    ) {}

    public record MembershipInquiryResponse(
            UUID id,
            Instant createdAt
    ) {
        static MembershipInquiryResponse from(MembershipInquiry row) {
            return new MembershipInquiryResponse(row.getId(), row.getCreatedAt());
        }
    }
}
