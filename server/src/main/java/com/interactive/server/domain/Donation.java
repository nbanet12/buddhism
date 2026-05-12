package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "donations")
public class Donation {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "amount", nullable = false)
    private long amount;

    @Column(name = "currency", nullable = false, length = 10)
    private String currency = "KRW";

    @Column(name = "method", length = 30)
    private String method;

    @Column(name = "note", columnDefinition = "text")
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Donation() {}

    public Donation(UUID userId, long amount) {
        this.userId = userId;
        this.amount = amount;
    }

    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public long getAmount() { return amount; }
    public String getCurrency() { return currency; }
    public String getMethod() { return method; }
    public String getNote() { return note; }
    public Instant getCreatedAt() { return createdAt; }

    public void setCurrency(String currency) { this.currency = currency; }
    public void setMethod(String method) { this.method = method; }
    public void setNote(String note) { this.note = note; }
}

