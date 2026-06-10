package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "calendar_events")
public class CalendarEvent {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "event_date", nullable = false, length = 20)
    private String eventDate;

    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected CalendarEvent() {}

    public CalendarEvent(String eventDate, String title) {
        this.eventDate = eventDate;
        this.title = title;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public String getEventDate() { return eventDate; }
    public String getTitle() { return title; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setEventDate(String eventDate) { this.eventDate = eventDate; }
    public void setTitle(String title) { this.title = title; }
}
