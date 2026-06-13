package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "membership_inquiries")
public class MembershipInquiry {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "organization_name", nullable = false, length = 200)
    private String organizationName;

    @Column(name = "representative_name", nullable = false, length = 120)
    private String representativeName;

    @Column(name = "dharma_name", length = 120)
    private String dharmaName;

    @Column(name = "phone", nullable = false, length = 30)
    private String phone;

    @Column(name = "email", length = 320)
    private String email;

    @Column(name = "branch", length = 40)
    private String branch;

    @Column(name = "address", length = 500)
    private String address;

    @Column(name = "message", columnDefinition = "text")
    private String message;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected MembershipInquiry() {}

    public MembershipInquiry(
            String organizationName,
            String representativeName,
            String phone
    ) {
        this.organizationName = organizationName;
        this.representativeName = representativeName;
        this.phone = phone;
    }

    public UUID getId() { return id; }
    public String getOrganizationName() { return organizationName; }
    public String getRepresentativeName() { return representativeName; }
    public String getDharmaName() { return dharmaName; }
    public String getPhone() { return phone; }
    public String getEmail() { return email; }
    public String getBranch() { return branch; }
    public String getAddress() { return address; }
    public String getMessage() { return message; }
    public Instant getCreatedAt() { return createdAt; }

    public void setDharmaName(String dharmaName) { this.dharmaName = dharmaName; }
    public void setEmail(String email) { this.email = email; }
    public void setBranch(String branch) { this.branch = branch; }
    public void setAddress(String address) { this.address = address; }
    public void setMessage(String message) { this.message = message; }
}
