package com.interactive.server.repo;

import com.interactive.server.domain.AdminPost;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AdminPostRepository extends JpaRepository<AdminPost, UUID> {
    List<AdminPost> findTop50ByCategoryOrderByCreatedAtDesc(String category);
}

