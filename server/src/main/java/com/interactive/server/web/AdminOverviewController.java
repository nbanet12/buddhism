package com.interactive.server.web;

import com.interactive.server.domain.Donation;
import com.interactive.server.domain.Inquiry;
import com.interactive.server.domain.UserProfile;
import com.interactive.server.repo.DonationRepository;
import com.interactive.server.repo.InquiryRepository;
import com.interactive.server.repo.UserProfileRepository;
import com.interactive.server.service.AdminGuard;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/admin/overview")
public class AdminOverviewController {
    private final UserProfileRepository profiles;
    private final InquiryRepository inquiries;
    private final DonationRepository donations;
    private final AdminGuard guard;

    public AdminOverviewController(
            UserProfileRepository profiles,
            InquiryRepository inquiries,
            DonationRepository donations,
            AdminGuard guard
    ) {
        this.profiles = profiles;
        this.inquiries = inquiries;
        this.donations = donations;
        this.guard = guard;
    }

    @GetMapping
    public AdminOverviewResponse get(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
        return new AdminOverviewResponse(
                profiles.findTop200ByOrderByCreatedAtDesc(),
                inquiries.findTop200ByOrderByCreatedAtDesc(),
                donations.findTop200ByOrderByCreatedAtDesc()
        );
    }

    public record AdminOverviewResponse(
            List<UserProfile> userProfiles,
            List<Inquiry> inquiries,
            List<Donation> donations
    ) {}
}
