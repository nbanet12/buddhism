package com.interactive.server.repo;

import com.interactive.server.domain.LeadershipMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface LeadershipMemberRepository extends JpaRepository<LeadershipMember, UUID> {
    List<LeadershipMember> findByGroupIdOrderBySortOrderAscRoleAsc(UUID groupId);
    void deleteByGroupId(UUID groupId);
}
