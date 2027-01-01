package com.project.investment.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "investment_plans")
public class InvestmentPlan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "plan_type", nullable = false, length = 30)
    private String planType;

    @Column(name = "interest_rate", nullable = false, precision = 8, scale = 4)
    private BigDecimal interestRate;

    @Column(name = "duration_days", nullable = false)
    private Integer durationDays;

    @Column(name = "min_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal minAmount;

    @Column(name = "max_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal maxAmount;

    @Column(name = "calculation_frequency", nullable = false, length = 30)
    private String calculationFrequency = "DAILY";

    @Column(name = "withdrawal_eligible", nullable = false)
    private boolean withdrawalEligible = true;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPlanType() { return planType; }
    public void setPlanType(String planType) { this.planType = planType; }
    public BigDecimal getInterestRate() { return interestRate; }
    public void setInterestRate(BigDecimal interestRate) { this.interestRate = interestRate; }
    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }
    public BigDecimal getMinAmount() { return minAmount; }
    public void setMinAmount(BigDecimal minAmount) { this.minAmount = minAmount; }
    public BigDecimal getMaxAmount() { return maxAmount; }
    public void setMaxAmount(BigDecimal maxAmount) { this.maxAmount = maxAmount; }
    public String getCalculationFrequency() { return calculationFrequency; }
    public void setCalculationFrequency(String calculationFrequency) { this.calculationFrequency = calculationFrequency; }
    public boolean isWithdrawalEligible() { return withdrawalEligible; }
    public void setWithdrawalEligible(boolean withdrawalEligible) { this.withdrawalEligible = withdrawalEligible; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
