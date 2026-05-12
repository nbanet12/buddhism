package com.interactive.server.repo;

import com.interactive.server.domain.Donation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DonationRepository extends JpaRepository<Donation, UUID> {
    List<Donation> findTop50ByUserIdOrderByCreatedAtDesc(UUID userId);

    List<Donation> findTop200ByOrderByCreatedAtDesc();
}

