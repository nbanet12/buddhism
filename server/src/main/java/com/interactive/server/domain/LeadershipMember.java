package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "leadership_members")
public class LeadershipMember {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "group_id", nullable = false)
    private UUID groupId;

    @Column(name = "role", nullable = false, length = 200)
    private String role;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "note", columnDefinition = "text")
    private String note;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected LeadershipMember() {}

    public LeadershipMember(UUID groupId, String role, String name, String note, int sortOrder) {
        this.groupId = groupId;
        this.role = role;
        this.name = name;
        this.note = note;
        this.sortOrder = sortOrder;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public UUID getGroupId() { return groupId; }
    public String getRole() { return role; }
    public String getName() { return name; }
    public String getNote() { return note; }
    public int getSortOrder() { return sortOrder; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setGroupId(UUID groupId) { this.groupId = groupId; }
    public void setRole(String role) { this.role = role; }
    public void setName(String name) { this.name = name; }
    public void setNote(String note) { this.note = note; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
