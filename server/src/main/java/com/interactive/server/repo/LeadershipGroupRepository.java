package com.interactive.server.repo;

import com.interactive.server.domain.LeadershipGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeadershipGroupRepository extends JpaRepository<LeadershipGroup, UUID> {
    List<LeadershipGroup> findAllByOrderBySortOrderAscTitleAsc();
    Optional<LeadershipGroup> findByGroupKey(String groupKey);
    boolean existsByGroupKey(String groupKey);
}
