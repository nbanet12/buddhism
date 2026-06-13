package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "leadership_groups")
public class LeadershipGroup {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "group_key", nullable = false, unique = true, length = 40)
    private String groupKey;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "source", length = 200)
    private String source;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected LeadershipGroup() {}

    public LeadershipGroup(String groupKey, String title, String source, int sortOrder) {
        this.groupKey = groupKey;
        this.title = title;
        this.source = source;
        this.sortOrder = sortOrder;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getGroupKey() { return groupKey; }
    public String getTitle() { return title; }
    public String getSource() { return source; }
    public int getSortOrder() { return sortOrder; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setGroupKey(String groupKey) { this.groupKey = groupKey; }
    public void setTitle(String title) { this.title = title; }
    public void setSource(String source) { this.source = source; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
