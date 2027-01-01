package com.project.investment.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "interest_transactions", uniqueConstraints = {
    @UniqueConstraint(name = "uk_interest_inv_date", columnNames = {"investment_id", "credited_date"})
})
public class InterestTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "investment_id", nullable = false)
    private Investment investment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "credited_date", nullable = false)
    private LocalDate creditedDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public Investment getInvestment() { return investment; }
    public void setInvestment(Investment investment) { this.investment = investment; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDate getCreditedDate() { return creditedDate; }
    public void setCreditedDate(LocalDate creditedDate) { this.creditedDate = creditedDate; }
}
