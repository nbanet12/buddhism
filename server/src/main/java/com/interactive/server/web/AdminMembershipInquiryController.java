package com.interactive.server.web;

import com.interactive.server.domain.MembershipInquiry;
import com.interactive.server.repo.MembershipInquiryRepository;
import com.interactive.server.service.AdminGuard;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/membership-inquiries")
public class AdminMembershipInquiryController {
    private final MembershipInquiryRepository repo;
    private final AdminGuard guard;

    public AdminMembershipInquiryController(MembershipInquiryRepository repo, AdminGuard guard) {
        this.repo = repo;
        this.guard = guard;
    }

    @GetMapping
    public List<MembershipInquiryResponse> list(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return repo.findTop200ByOrderByCreatedAtDesc().stream()
                .map(MembershipInquiryResponse::from)
                .toList();
    }

    private void requireAdmin(Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
    }

    public record MembershipInquiryResponse(
            UUID id,
            String organizationName,
            String representativeName,
            String dharmaName,
            String phone,
            String email,
            String branch,
            String address,
            String message,
            Instant createdAt
    ) {
        static MembershipInquiryResponse from(MembershipInquiry row) {
            return new MembershipInquiryResponse(
                    row.getId(),
                    row.getOrganizationName(),
                    row.getRepresentativeName(),
                    row.getDharmaName(),
                    row.getPhone(),
                    row.getEmail(),
                    row.getBranch(),
                    row.getAddress(),
                    row.getMessage(),
                    row.getCreatedAt()
            );
        }
    }
}
