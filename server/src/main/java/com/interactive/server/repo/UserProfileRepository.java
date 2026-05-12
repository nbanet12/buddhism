package com.interactive.server.repo;

import com.interactive.server.domain.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {
    Optional<UserProfile> findByEmail(String email);

    long countByRoleIgnoreCase(String role);

    List<UserProfile> findTop200ByOrderByCreatedAtDesc();
}

