package com.interactive.server.repo;

import com.interactive.server.domain.TrainingInquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TrainingInquiryRepository extends JpaRepository<TrainingInquiry, UUID> {
    List<TrainingInquiry> findTop200ByOrderByCreatedAtDesc();
}
