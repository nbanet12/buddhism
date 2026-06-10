package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "member_organizations")
public class MemberOrganization {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "org_no", nullable = false, unique = true)
    private Integer orgNo;

    @Column(name = "name", nullable = false, columnDefinition = "text")
    private String name;

    @Column(name = "branch", nullable = false, length = 20)
    private String branch;

    @Column(name = "address", nullable = false, columnDefinition = "text")
    private String address;

    @Column(name = "dharma_name", columnDefinition = "text")
    private String dharmaName;

    @Column(name = "legal_name", columnDefinition = "text")
    private String legalName;

    @Column(name = "representative", nullable = false, columnDefinition = "text")
    private String representative;

    @Column(name = "title", columnDefinition = "text")
    private String title;

    @Column(name = "phone", length = 40)
    private String phone;

    @Column(name = "activities", columnDefinition = "text")
    private String activities;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected MemberOrganization() {}

    public MemberOrganization(
            Integer orgNo,
            String name,
            String branch,
            String address,
            String dharmaName,
            String legalName,
            String representative,
            String title
    ) {
        this.orgNo = orgNo;
        this.name = name;
        this.branch = branch;
        this.address = address.isBlank() ? "—" : address;
        this.dharmaName = dharmaName;
        this.legalName = legalName;
        this.representative = representative.isBlank() ? "—" : representative;
        this.title = title;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public Integer getOrgNo() { return orgNo; }
    public String getName() { return name; }
    public String getBranch() { return branch; }
    public String getAddress() { return address; }
    public String getDharmaName() { return dharmaName; }
    public String getLegalName() { return legalName; }
    public String getRepresentative() { return representative; }
    public String getTitle() { return title; }
    public String getPhone() { return phone; }
    public String getActivities() { return activities; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setOrgNo(Integer orgNo) { this.orgNo = orgNo; }
    public void setName(String name) { this.name = name; }
    public void setBranch(String branch) { this.branch = branch; }
    public void setAddress(String address) { this.address = address; }
    public void setDharmaName(String dharmaName) { this.dharmaName = dharmaName; }
    public void setLegalName(String legalName) { this.legalName = legalName; }
    public void setRepresentative(String representative) { this.representative = representative; }
    public void setTitle(String title) { this.title = title; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setActivities(String activities) { this.activities = activities; }
}
