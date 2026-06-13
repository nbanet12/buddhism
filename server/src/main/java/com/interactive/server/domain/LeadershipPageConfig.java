package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "leadership_page_config")
public class LeadershipPageConfig {
    @Id
    private short id = 1;

    @Column(name = "disclaimer", nullable = false, columnDefinition = "text")
    private String disclaimer;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected LeadershipPageConfig() {}

    public LeadershipPageConfig(String disclaimer) {
        this.disclaimer = disclaimer;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public short getId() { return id; }
    public String getDisclaimer() { return disclaimer; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
}
