package com.interactive.server.repo;

import com.interactive.server.domain.Inquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface InquiryRepository extends JpaRepository<Inquiry, UUID> {
    List<Inquiry> findTop50ByUserIdOrderByCreatedAtDesc(UUID userId);

    List<Inquiry> findTop200ByOrderByCreatedAtDesc();
}

