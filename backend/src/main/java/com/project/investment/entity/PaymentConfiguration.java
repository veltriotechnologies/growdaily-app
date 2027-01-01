package com.project.investment.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_configurations")
public class PaymentConfiguration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "upi_id", nullable = false, length = 120)
    private String upiId;

    @Column(name = "qr_code_url", length = 500)
    private String qrCodeUrl;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    @Column(name = "contact_number", length = 30)
    private String contactNumber;

    @Column(name = "deposits_enabled", nullable = false)
    private boolean depositsEnabled = true;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void onUpdate() { this.updatedAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public String getUpiId() { return upiId; }
    public void setUpiId(String upiId) { this.upiId = upiId; }
    public String getQrCodeUrl() { return qrCodeUrl; }
    public void setQrCodeUrl(String qrCodeUrl) { this.qrCodeUrl = qrCodeUrl; }
    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }
    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
    public boolean isDepositsEnabled() { return depositsEnabled; }
    public void setDepositsEnabled(boolean depositsEnabled) { this.depositsEnabled = depositsEnabled; }
}
