package com.interactive.server.repo;

import com.interactive.server.domain.AdminPost;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AdminPostRepository extends JpaRepository<AdminPost, UUID> {
    List<AdminPost> findByCategoryOrderByPostNoDesc(String category);

    Optional<AdminPost> findByCategoryAndPostNo(String category, int postNo);

    @Query("SELECT COALESCE(MAX(p.postNo), 0) FROM AdminPost p WHERE p.category = :category")
    int maxPostNo(@Param("category") String category);
}

