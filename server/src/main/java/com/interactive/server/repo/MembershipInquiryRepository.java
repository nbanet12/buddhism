package com.interactive.server.repo;

import com.interactive.server.domain.MembershipInquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MembershipInquiryRepository extends JpaRepository<MembershipInquiry, UUID> {
    List<MembershipInquiry> findTop200ByOrderByCreatedAtDesc();
}
