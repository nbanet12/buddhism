package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "admin_posts")
public class AdminPost {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "category", nullable = false, length = 30)
    private String category; // "news" | "administration" 등

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "body", nullable = false, columnDefinition = "text")
    private String body;

    @Column(name = "author_user_id")
    private UUID authorUserId;

    @Column(name = "post_no")
    private Integer postNo;

    @Column(name = "author_name", length = 80)
    private String authorName;

    @Column(name = "display_date", length = 20)
    private String displayDate;

    @Column(name = "view_count", nullable = false)
    private int viewCount = 0;

    @Column(name = "pinned", nullable = false)
    private boolean pinned = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected AdminPost() {}

    public AdminPost(
            String category,
            String title,
            String body,
            UUID authorUserId,
            int postNo,
            String authorName,
            String displayDate,
            int viewCount,
            boolean pinned
    ) {
        this.category = category;
        this.title = title;
        this.body = body;
        this.authorUserId = authorUserId;
        this.postNo = postNo;
        this.authorName = authorName;
        this.displayDate = displayDate;
        this.viewCount = viewCount;
        this.pinned = pinned;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getCategory() { return category; }
    public String getTitle() { return title; }
    public String getBody() { return body; }
    public UUID getAuthorUserId() { return authorUserId; }
    public Integer getPostNo() { return postNo; }
    public String getAuthorName() { return authorName; }
    public String getDisplayDate() { return displayDate; }
    public int getViewCount() { return viewCount; }
    public boolean isPinned() { return pinned; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setTitle(String title) { this.title = title; }
    public void setBody(String body) { this.body = body; }
    public void setPostNo(Integer postNo) { this.postNo = postNo; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public void setDisplayDate(String displayDate) { this.displayDate = displayDate; }
    public void setViewCount(int viewCount) { this.viewCount = viewCount; }
    public void setPinned(boolean pinned) { this.pinned = pinned; }
}

