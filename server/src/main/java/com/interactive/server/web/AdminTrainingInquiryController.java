package com.interactive.server.web;

import com.interactive.server.domain.TrainingInquiry;
import com.interactive.server.repo.TrainingInquiryRepository;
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
@RequestMapping("/api/admin/training-inquiries")
public class AdminTrainingInquiryController {
    private final TrainingInquiryRepository repo;
    private final AdminGuard guard;

    public AdminTrainingInquiryController(TrainingInquiryRepository repo, AdminGuard guard) {
        this.repo = repo;
        this.guard = guard;
    }

    @GetMapping
    public List<TrainingInquiryResponse> list(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return repo.findTop200ByOrderByCreatedAtDesc().stream()
                .map(TrainingInquiryResponse::from)
                .toList();
    }

    private void requireAdmin(Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
    }

    public record TrainingInquiryResponse(
            UUID id,
            String applicantName,
            String phone,
            String email,
            String courseTitle,
            String message,
            Instant createdAt
    ) {
        static TrainingInquiryResponse from(TrainingInquiry row) {
            return new TrainingInquiryResponse(
                    row.getId(),
                    row.getApplicantName(),
                    row.getPhone(),
                    row.getEmail(),
                    row.getCourseTitle(),
                    row.getMessage(),
                    row.getCreatedAt()
            );
        }
    }
}
