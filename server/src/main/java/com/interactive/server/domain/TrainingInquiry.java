package com.interactive.server.domain;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "training_inquiries")
public class TrainingInquiry {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "applicant_name", nullable = false, length = 120)
    private String applicantName;

    @Column(name = "phone", nullable = false, length = 30)
    private String phone;

    @Column(name = "email", length = 320)
    private String email;

    @Column(name = "course_title", length = 200)
    private String courseTitle;

    @Column(name = "message", columnDefinition = "text")
    private String message;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected TrainingInquiry() {}

    public TrainingInquiry(String applicantName, String phone) {
        this.applicantName = applicantName;
        this.phone = phone;
    }

    public UUID getId() { return id; }
    public String getApplicantName() { return applicantName; }
    public String getPhone() { return phone; }
    public String getEmail() { return email; }
    public String getCourseTitle() { return courseTitle; }
    public String getMessage() { return message; }
    public Instant getCreatedAt() { return createdAt; }

    public void setEmail(String email) { this.email = email; }
    public void setCourseTitle(String courseTitle) { this.courseTitle = courseTitle; }
    public void setMessage(String message) { this.message = message; }
}
