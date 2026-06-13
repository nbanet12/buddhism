package com.interactive.server.web;

import com.interactive.server.domain.TrainingInquiry;
import com.interactive.server.repo.TrainingInquiryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/public/training-inquiries")
public class PublicTrainingInquiryController {
    private final TrainingInquiryRepository repo;

    public PublicTrainingInquiryController(TrainingInquiryRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public TrainingInquiryResponse create(@Valid @RequestBody CreateTrainingInquiryRequest req) {
        TrainingInquiry row = new TrainingInquiry(trim(req.applicantName()), trim(req.phone()));
        row.setEmail(blankToNull(req.email()));
        row.setCourseTitle(blankToNull(req.courseTitle()));
        row.setMessage(blankToNull(req.message()));
        TrainingInquiry saved = repo.save(row);
        return TrainingInquiryResponse.from(saved);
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

    public record CreateTrainingInquiryRequest(
            @NotBlank String applicantName,
            @NotBlank String phone,
            String email,
            String courseTitle,
            String message
    ) {}

    public record TrainingInquiryResponse(UUID id, Instant createdAt) {
        static TrainingInquiryResponse from(TrainingInquiry row) {
            return new TrainingInquiryResponse(row.getId(), row.getCreatedAt());
        }
    }
}
