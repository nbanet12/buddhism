package com.interactive.server.repo;

import com.interactive.server.domain.MemberOrganization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MemberOrganizationRepository extends JpaRepository<MemberOrganization, UUID> {
    List<MemberOrganization> findAllByOrderByOrgNoAsc();
}
