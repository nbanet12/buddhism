package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "cms_documents")
public class CmsDocument {
    @Id
    @Column(name = "content_key", length = 40)
    private String contentKey;

    @Column(name = "payload_json", nullable = false, columnDefinition = "text")
    private String payloadJson;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected CmsDocument() {}

    public CmsDocument(String contentKey, String payloadJson) {
        this.contentKey = contentKey;
        this.payloadJson = payloadJson;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public String getContentKey() { return contentKey; }
    public String getPayloadJson() { return payloadJson; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setPayloadJson(String payloadJson) { this.payloadJson = payloadJson; }
}
