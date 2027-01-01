package com.project.investment.controller;

import com.project.investment.entity.*;
import com.project.investment.repository.*;
import com.project.investment.service.FileStorageService;
import com.project.investment.service.WalletService;
import com.project.investment.scheduler.InterestScheduler;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final CustomerProfileRepository profileRepository;
    private final InvestmentPlanRepository planRepository;
    private final InvestmentRepository investmentRepository;
    private final DepositRequestRepository depositRepository;
    private final WithdrawalRequestRepository withdrawalRepository;
    private final WalletTransactionRepository transactionRepository;
    private final PaymentConfigurationRepository paymentConfigRepository;
    private final AdminAuditLogRepository auditLogRepository;
    private final WalletService walletService;
    private final FileStorageService fileStorageService;
    private final InterestScheduler interestScheduler;
    private final PlanConfigRepository planConfigRepository;

    public AdminController(
            UserRepository userRepository,
            WalletRepository walletRepository,
            CustomerProfileRepository profileRepository,
            InvestmentPlanRepository planRepository,
            InvestmentRepository investmentRepository,
            DepositRequestRepository depositRepository,
            WithdrawalRequestRepository withdrawalRepository,
            WalletTransactionRepository transactionRepository,
            PaymentConfigurationRepository paymentConfigRepository,
            AdminAuditLogRepository auditLogRepository,
            WalletService walletService,
            FileStorageService fileStorageService,
            InterestScheduler interestScheduler,
            PlanConfigRepository planConfigRepository) {
        this.userRepository = userRepository;
        this.walletRepository = walletRepository;
        this.profileRepository = profileRepository;
        this.planRepository = planRepository;
        this.investmentRepository = investmentRepository;
        this.depositRepository = depositRepository;
        this.withdrawalRepository = withdrawalRepository;
        this.transactionRepository = transactionRepository;
        this.paymentConfigRepository = paymentConfigRepository;
        this.auditLogRepository = auditLogRepository;
        this.walletService = walletService;
        this.fileStorageService = fileStorageService;
        this.interestScheduler = interestScheduler;
        this.planConfigRepository = planConfigRepository;
    }

    private void logAudit(User admin, String action, String entity, Long targetId, String details) {
        AdminAuditLog log = new AdminAuditLog();
        log.setAdminId(admin.getId());
        log.setAction(action);
        log.setTargetEntity(entity);
        log.setTargetId(targetId);
        log.setDetails(details);
        auditLogRepository.save(log);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard() {
        BigDecimal totalDeposits = depositRepository.findAll().stream()
                .filter(d -> "APPROVED".equals(d.getStatus()))
                .map(DepositRequest::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalInvestments = investmentRepository.findAll().stream()
                .map(Investment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalWithdrawals = withdrawalRepository.findAll().stream()
                .filter(w -> "COMPLETED".equals(w.getStatus()))
                .map(WithdrawalRequest::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalInterest = investmentRepository.findAll().stream()
                .map(Investment::getInterestEarned)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ResponseEntity.ok(Map.of(
                "totalCustomers", userRepository.countByRoleName("CUSTOMER"),
                "totalDeposits", totalDeposits,
                "totalInvestments", totalInvestments,
                "totalWithdrawals", totalWithdrawals,
                "totalInterestCredited", totalInterest,
                "activeInvestmentsCount", investmentRepository.countByStatus("ACTIVE"),
                "pendingDepositsCount", depositRepository.countByStatus("PENDING"),
                "pendingWithdrawalsCount", withdrawalRepository.countByStatus("PENDING")
        ));
    }

    @GetMapping("/customers")
    public ResponseEntity<?> getCustomers(@RequestParam(required = false, defaultValue = "") String search) {
        List<User> users = search.isBlank()
                ? userRepository.findByRoleName("CUSTOMER")
                : userRepository.findByRoleNameAndNameContainingIgnoreCaseOrRoleNameAndEmailContainingIgnoreCase(
                        "CUSTOMER", search, "CUSTOMER", search);

        List<Map<String, Object>> result = users.stream().map(u -> {
            Wallet w = walletRepository.findByUserId(u.getId()).orElse(new Wallet());
            BigDecimal totalDeposited = depositRepository.findByUserIdOrderByCreatedAtDesc(u.getId()).stream()
                    .filter(d -> "APPROVED".equals(d.getStatus()))
                    .map(DepositRequest::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            List<Investment> userInvestments = investmentRepository.findByUserIdOrderByCreatedAtDesc(u.getId());
            BigDecimal totalInvested = userInvestments.stream()
                    .filter(i -> "ACTIVE".equals(i.getStatus()))
                    .map(Investment::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalInterest = userInvestments.stream()
                    .map(Investment::getInterestEarned)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal alreadyWithdrawn = withdrawalRepository.findByUserIdOrderByCreatedAtDesc(u.getId()).stream()
                    .filter(wd -> !"REJECTED".equals(wd.getStatus()))
                    .map(WithdrawalRequest::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal withdrawableInterest = totalInterest.subtract(alreadyWithdrawn).max(BigDecimal.ZERO);
            BigDecimal pureWalletBalance = w.getBalance().subtract(withdrawableInterest).max(BigDecimal.ZERO);
            Map<String, Object> m = new java.util.HashMap<>();
            m.put("id", u.getId());
            m.put("name", u.getName());
            m.put("email", u.getEmail());
            m.put("mobileNumber", u.getMobileNumber());
            m.put("active", u.isActive());
            m.put("walletBalance", pureWalletBalance);
            m.put("totalDeposited", totalDeposited);
            m.put("totalInvested", totalInvested);
            m.put("availableWithdrawalBalance", withdrawableInterest);
            return m;
        }).toList();
        return ResponseEntity.ok(result);
    }

    @PutMapping("/customers/{id}/status")
    public ResponseEntity<?> toggleCustomerStatus(
            @AuthenticationPrincipal User admin,
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> req) {
        User customer = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        customer.setActive(Boolean.TRUE.equals(req.get("active")));
        userRepository.save(customer);
        logAudit(admin, "TOGGLE_STATUS", "User", id, "active=" + customer.isActive());
        return ResponseEntity.ok(Map.of("message", "Status updated"));
    }

    @PutMapping("/customers/{id}/kyc")
    @Transactional
    public ResponseEntity<?> updateKyc(
            @AuthenticationPrincipal User admin,
            @PathVariable Long id,
            @RequestBody Map<String, String> req) {
        CustomerProfile profile = profileRepository.findByUserId(id)
                .orElseThrow(() -> new IllegalArgumentException("Profile not found"));
        profile.setKycStatus(req.getOrDefault("status", "VERIFIED"));
        profileRepository.save(profile);
        logAudit(admin, "UPDATE_KYC", "CustomerProfile", id, "status=" + profile.getKycStatus());
        return ResponseEntity.ok(Map.of("message", "KYC updated"));
    }

    @GetMapping("/investment-plans")
    public ResponseEntity<?> getPlans() {
        return ResponseEntity.ok(planRepository.findAll());
    }

    @PostMapping("/investment-plans")
    public ResponseEntity<?> createPlan(@AuthenticationPrincipal User admin, @RequestBody InvestmentPlan plan) {
        InvestmentPlan saved = planRepository.save(plan);
        logAudit(admin, "CREATE_PLAN", "InvestmentPlan", saved.getId(), saved.getName());
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/deposits")
    public ResponseEntity<?> getDeposits() {
        List<Map<String, Object>> list = depositRepository.findAllByOrderByCreatedAtDesc().stream().map(d -> Map.<String, Object>of(
                "id", d.getId(),
                "customerId", d.getUser().getId(),
                "customerName", d.getUser().getName(),
                "amount", d.getAmount(),
                "upiTransactionId", d.getUpiTransactionId(),
                "screenshotUrl", d.getScreenshotUrl(),
                "status", d.getStatus(),
                "createdAt", d.getCreatedAt()
        )).toList();
        return ResponseEntity.ok(list);
    }

    @PutMapping("/deposits/{id}/approve")
    @Transactional
    public ResponseEntity<?> approveDeposit(
            @AuthenticationPrincipal User admin,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> req) {
        DepositRequest dep = depositRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Deposit not found"));
        if (!"PENDING".equals(dep.getStatus())) {
            throw new IllegalStateException("Deposit already processed");
        }
        dep.setStatus("APPROVED");
        dep.setReviewedBy(admin.getId());
        dep.setReviewedAt(LocalDateTime.now());
        if (req != null) dep.setAdminRemarks(req.get("remarks"));
        depositRepository.save(dep);

        walletService.credit(dep.getUser(), dep.getAmount(), "DEPOSIT", "QR Deposit Approved", dep.getUpiTransactionId());
        logAudit(admin, "APPROVE_DEPOSIT", "DepositRequest", id, "Amount=" + dep.getAmount());
        return ResponseEntity.ok(Map.of("message", "Deposit approved"));
    }

    @PutMapping("/deposits/{id}/reject")
    @Transactional
    public ResponseEntity<?> rejectDeposit(
            @AuthenticationPrincipal User admin,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> req) {
        DepositRequest dep = depositRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Deposit not found"));
        if (!"PENDING".equals(dep.getStatus())) {
            throw new IllegalStateException("Deposit already processed");
        }
        dep.setStatus("REJECTED");
        dep.setReviewedBy(admin.getId());
        dep.setReviewedAt(LocalDateTime.now());
        if (req != null) dep.setAdminRemarks(req.get("remarks"));
        depositRepository.save(dep);
        logAudit(admin, "REJECT_DEPOSIT", "DepositRequest", id, "Rejected");
        return ResponseEntity.ok(Map.of("message", "Deposit rejected"));
    }

    @GetMapping("/withdrawals")
    public ResponseEntity<?> getWithdrawals() {
        List<Map<String, Object>> list = withdrawalRepository.findAllByOrderByCreatedAtDesc().stream().map(w -> Map.<String, Object>of(
                "id", w.getId(),
                "customerId", w.getUser().getId(),
                "customerName", w.getUser().getName(),
                "amount", w.getAmount(),
                "payoutDetails", w.getPayoutDetails(),
                "status", w.getStatus(),
                "createdAt", w.getCreatedAt()
        )).toList();
        return ResponseEntity.ok(list);
    }

    @PutMapping("/withdrawals/{id}/approve")
    @Transactional
    public ResponseEntity<?> approveWithdrawal(@AuthenticationPrincipal User admin, @PathVariable Long id) {
        WithdrawalRequest w = withdrawalRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Withdrawal not found"));
        if (!"PENDING".equals(w.getStatus())) throw new IllegalStateException("Already processed");
        w.setStatus("APPROVED");
        w.setReviewedBy(admin.getId());
        w.setReviewedAt(LocalDateTime.now());
        withdrawalRepository.save(w);
        logAudit(admin, "APPROVE_WITHDRAWAL", "WithdrawalRequest", id, "Approved");
        return ResponseEntity.ok(Map.of("message", "Withdrawal approved"));
    }

    @PutMapping("/withdrawals/{id}/reject")
    @Transactional
    public ResponseEntity<?> rejectWithdrawal(
            @AuthenticationPrincipal User admin,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> req) {
        WithdrawalRequest w = withdrawalRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Withdrawal not found"));
        if (!"PENDING".equals(w.getStatus())) throw new IllegalStateException("Already processed");
        w.setStatus("REJECTED");
        w.setReviewedBy(admin.getId());
        w.setReviewedAt(LocalDateTime.now());
        if (req != null) w.setAdminRemarks(req.get("remarks"));
        withdrawalRepository.save(w);

        walletService.credit(w.getUser(), w.getAmount(), "REFUND", "Withdrawal rejected refund", "WDR-REF-" + id);
        logAudit(admin, "REJECT_WITHDRAWAL", "WithdrawalRequest", id, "Rejected & refunded");
        return ResponseEntity.ok(Map.of("message", "Withdrawal rejected and refunded"));
    }

    @PutMapping("/withdrawals/{id}/complete")
    @Transactional
    public ResponseEntity<?> completeWithdrawal(
            @AuthenticationPrincipal User admin,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> req) {
        WithdrawalRequest w = withdrawalRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Withdrawal not found"));
        w.setStatus("COMPLETED");
        if (req != null) w.setPayoutReference(req.get("referenceId"));
        withdrawalRepository.save(w);
        logAudit(admin, "COMPLETE_WITHDRAWAL", "WithdrawalRequest", id, "Completed");
        return ResponseEntity.ok(Map.of("message", "Withdrawal completed"));
    }

    @GetMapping("/transactions")
    public ResponseEntity<?> getTransactions() {
        List<Map<String, Object>> list = transactionRepository.findAllByOrderByCreatedAtDesc().stream().map(t -> Map.<String, Object>of(
                "transactionId", t.getTransactionId(),
                "customerId", t.getUser().getId(),
                "customerName", t.getUser().getName(),
                "type", t.getType(),
                "amount", t.getAmount(),
                "status", t.getStatus(),
                "createdAt", t.getCreatedAt()
        )).toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/payment-settings")
    public ResponseEntity<?> getPaymentSettings() {
        return ResponseEntity.ok(paymentConfigRepository.findAll().stream().findFirst().orElse(null));
    }

    @PutMapping("/payment-settings")
    public ResponseEntity<?> updatePaymentSettings(
            @AuthenticationPrincipal User admin,
            @RequestParam("upiId") String upiId,
            @RequestParam(value = "instructions", required = false) String instructions,
            @RequestParam(value = "contactNumber", required = false) String contactNumber,
            @RequestParam(value = "depositsEnabled", defaultValue = "true") boolean depositsEnabled,
            @RequestParam(value = "removeQr", defaultValue = "false") boolean removeQr,
            @RequestParam(value = "qrCode", required = false) MultipartFile qrCode) {
        PaymentConfiguration cfg = paymentConfigRepository.findAll().stream().findFirst()
                .orElse(new PaymentConfiguration());
        cfg.setUpiId(upiId);
        cfg.setInstructions(instructions);
        cfg.setContactNumber(contactNumber);
        cfg.setDepositsEnabled(depositsEnabled);
        if (removeQr) {
            if (cfg.getQrCodeUrl() != null) {
                try {
                    String relative = cfg.getQrCodeUrl().replaceFirst("^/uploads/", "");
                    java.nio.file.Files.deleteIfExists(java.nio.file.Paths.get("uploads", relative));
                } catch (Exception ignored) {}
            }
            cfg.setQrCodeUrl(null);
        } else if (qrCode != null && !qrCode.isEmpty()) {
            cfg.setQrCodeUrl(fileStorageService.store(qrCode, "payment-qr"));
        }
        paymentConfigRepository.save(cfg);
        logAudit(admin, "UPDATE_PAYMENT_SETTINGS", "PaymentConfiguration", cfg.getId(), upiId);
        return ResponseEntity.ok(cfg);
    }

    @PostMapping("/trigger-interest")
    public ResponseEntity<?> triggerInterest(@AuthenticationPrincipal User admin) {
        interestScheduler.creditDailyInterest();
        return ResponseEntity.ok(Map.of("message", "Daily interest job executed"));
    }

    @PutMapping("/plan-configs")
    public ResponseEntity<?> savePlanConfigs(
            @AuthenticationPrincipal User admin,
            @RequestBody Map<String, Object> req) {
        String configJson = req.get("configJson") != null ? req.get("configJson").toString() : "[]";
        PlanConfig cfg = planConfigRepository.findAll().stream().findFirst().orElse(new PlanConfig());
        cfg.setConfigJson(configJson);
        cfg.setUpdatedAt(java.time.LocalDateTime.now());
        planConfigRepository.save(cfg);
        return ResponseEntity.ok(Map.of("message", "Plan configs saved to database"));
    }
}
