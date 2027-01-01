package com.project.investment.controller;

import com.project.investment.entity.*;
import com.project.investment.repository.*;
import com.project.investment.service.FileStorageService;
import com.project.investment.service.WalletService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
public class CustomerController {

    private final WalletRepository walletRepository;
    private final InvestmentRepository investmentRepository;
    private final DepositRequestRepository depositRepository;
    private final WithdrawalRequestRepository withdrawalRepository;
    private final WalletTransactionRepository transactionRepository;
    private final InvestmentPlanRepository planRepository;
    private final PaymentConfigurationRepository paymentConfigRepository;
    private final CustomerProfileRepository profileRepository;
    private final WalletService walletService;
    private final FileStorageService fileStorageService;
    private final PlanConfigRepository planConfigRepository;
    private final BankAccountRepository bankAccountRepository;

    public CustomerController(
            WalletRepository walletRepository,
            InvestmentRepository investmentRepository,
            DepositRequestRepository depositRepository,
            WithdrawalRequestRepository withdrawalRepository,
            WalletTransactionRepository transactionRepository,
            InvestmentPlanRepository planRepository,
            PaymentConfigurationRepository paymentConfigRepository,
            CustomerProfileRepository profileRepository,
            WalletService walletService,
            FileStorageService fileStorageService,
            PlanConfigRepository planConfigRepository,
            BankAccountRepository bankAccountRepository) {
        this.walletRepository = walletRepository;
        this.investmentRepository = investmentRepository;
        this.depositRepository = depositRepository;
        this.withdrawalRepository = withdrawalRepository;
        this.transactionRepository = transactionRepository;
        this.planRepository = planRepository;
        this.paymentConfigRepository = paymentConfigRepository;
        this.profileRepository = profileRepository;
        this.walletService = walletService;
        this.fileStorageService = fileStorageService;
        this.planConfigRepository = planConfigRepository;
        this.bankAccountRepository = bankAccountRepository;
    }

    @GetMapping("/customer/dashboard")
    public ResponseEntity<?> dashboard(@AuthenticationPrincipal User user) {
        Wallet wallet = walletRepository.findByUserId(user.getId()).orElse(new Wallet());
        List<Investment> investments = investmentRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<Investment> active = investments.stream().filter(i -> "ACTIVE".equals(i.getStatus())).toList();

        BigDecimal totalInvested = active.stream().map(Investment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalInterest = investments.stream().map(Investment::getInterestEarned).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal alreadyWithdrawn = withdrawalRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(w -> !"REJECTED".equals(w.getStatus()))
                .map(WithdrawalRequest::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal withdrawableInterest = totalInterest.subtract(alreadyWithdrawn).max(BigDecimal.ZERO);

        List<Map<String, Object>> activeList = active.stream().map(i -> Map.<String, Object>of(
                "id", i.getId(),
                "productName", i.getPlan().getName(),
                "planName", i.getPlan().getName(),
                "amount", i.getAmount(),
                "interestRate", i.getInterestRate(),
                "interestEarned", i.getInterestEarned(),
                "startDate", i.getStartDate(),
                "maturityDate", i.getMaturityDate()
        )).toList();

        List<Map<String, Object>> recentTx = transactionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().limit(5).map(t -> Map.<String, Object>of(
                        "transactionId", t.getTransactionId(),
                        "type", t.getType(),
                        "amount", t.getAmount(),
                        "status", t.getStatus(),
                        "createdAt", t.getCreatedAt()
                )).toList();

        return ResponseEntity.ok(Map.of(
                "walletBalance", wallet.getBalance(),
                "availableWithdrawalBalance", wallet.getAvailableWithdrawalBalance(),
                "totalInvestedAmount", totalInvested,
                "totalInterestEarned", totalInterest,
                "withdrawableInterest", withdrawableInterest,
                "activeInvestmentsCount", active.size(),
                "pendingDepositsCount", depositRepository.countByUserIdAndStatus(user.getId(), "PENDING"),
                "pendingWithdrawalsCount", withdrawalRepository.countByUserIdAndStatus(user.getId(), "PENDING"),
                "activeInvestmentsList", activeList,
                "recentTransactions", recentTx
        ));
    }

    @GetMapping("/investment-plans")
    public ResponseEntity<?> getPlans() {
        return ResponseEntity.ok(planRepository.findByActiveTrue());
    }

    @GetMapping("/plan-configs")
    public ResponseEntity<?> getPlanConfigs() {
        String json = planConfigRepository.findAll().stream()
                .findFirst()
                .map(PlanConfig::getConfigJson)
                .orElse("");
        return ResponseEntity.ok(Map.of("configJson", json));
    }

    @GetMapping("/investments")
    public ResponseEntity<?> getInvestments(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> list = investmentRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(i -> Map.<String, Object>of(
                        "id", i.getId(),
                        "productName", i.getPlan().getName(),
                        "planName", i.getPlan().getName(),
                        "amount", i.getAmount(),
                        "interestRate", i.getInterestRate(),
                        "projectedInterest", i.getProjectedInterest(),
                        "interestEarned", i.getInterestEarned(),
                        "startDate", i.getStartDate(),
                        "maturityDate", i.getMaturityDate(),
                        "status", i.getStatus()
                )).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/investments")
    @Transactional
    public ResponseEntity<?> createInvestment(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> req) {
        Long planId = Long.valueOf(req.get("planId").toString());
        BigDecimal amount = new BigDecimal(req.get("amount").toString());

        InvestmentPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new IllegalArgumentException("Plan not found"));

        if (!plan.isActive()) {
            throw new IllegalArgumentException("Selected plan is inactive");
        }
        if (amount.compareTo(plan.getMinAmount()) < 0 || amount.compareTo(plan.getMaxAmount()) > 0) {
            throw new IllegalArgumentException("Amount must be between " + plan.getMinAmount() + " and " + plan.getMaxAmount());
        }

        walletService.debitForInvestment(user, amount, "Invested in " + plan.getName(), "PLAN-" + planId);

        BigDecimal projected = amount.multiply(plan.getInterestRate())
                .multiply(BigDecimal.valueOf(30))
                .divide(BigDecimal.valueOf(100 * 30L), 2, RoundingMode.HALF_UP);

        Investment inv = new Investment();
        inv.setUser(user);
        inv.setPlan(plan);
        inv.setAmount(amount);
        inv.setInterestRate(plan.getInterestRate());
        inv.setProjectedInterest(projected);
        inv.setStartDate(LocalDate.now());
        inv.setMaturityDate(LocalDate.now().plusDays(30));
        inv.setStatus("ACTIVE");
        investmentRepository.save(inv);

        return ResponseEntity.ok(Map.of("message", "Investment created", "id", inv.getId()));
    }

    @GetMapping("/customer/payment-config")
    public ResponseEntity<?> getPaymentConfig() {
        return ResponseEntity.ok(paymentConfigRepository.findAll().stream().findFirst().orElse(null));
    }

    @GetMapping("/deposits")
    public ResponseEntity<?> getDeposits(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> list = depositRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(d -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("id", d.getId());
                    m.put("amount", d.getAmount());
                    m.put("upiTransactionId", d.getUpiTransactionId());
                    m.put("screenshotUrl", d.getScreenshotUrl());
                    m.put("status", d.getStatus());
                    m.put("adminRemarks", d.getAdminRemarks());
                    m.put("createdAt", d.getCreatedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/deposits")
    public ResponseEntity<?> submitDeposit(
            @AuthenticationPrincipal User user,
            @RequestParam("amount") BigDecimal amount,
            @RequestParam("upiTransactionId") String upiTransactionId,
            @RequestParam("screenshot") MultipartFile screenshot) {
        if (amount.compareTo(BigDecimal.valueOf(100)) < 0) {
            throw new IllegalArgumentException("Minimum deposit is 100");
        }
        if (depositRepository.existsByUpiTransactionId(upiTransactionId)) {
            throw new IllegalStateException("This UPI Transaction ID has already been submitted");
        }
        String url = fileStorageService.store(screenshot, "deposits");

        DepositRequest dep = new DepositRequest();
        dep.setUser(user);
        dep.setAmount(amount);
        dep.setUpiTransactionId(upiTransactionId);
        dep.setScreenshotUrl(url);
        dep.setStatus("PENDING");
        depositRepository.save(dep);

        return ResponseEntity.ok(Map.of("message", "Deposit submitted for verification", "id", dep.getId()));
    }

    @GetMapping("/withdrawals")
    public ResponseEntity<?> getWithdrawals(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> list = withdrawalRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(w -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("id", w.getId());
                    m.put("amount", w.getAmount());
                    m.put("payoutDetails", w.getPayoutDetails());
                    m.put("status", w.getStatus());
                    m.put("payoutReference", w.getPayoutReference());
                    m.put("createdAt", w.getCreatedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/withdrawals")
    @Transactional
    public ResponseEntity<?> requestWithdrawal(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> req) {
        BigDecimal amount = new BigDecimal(req.get("amount").toString());
        String payoutDetails = req.get("payoutDetails").toString();

        if (amount.compareTo(BigDecimal.valueOf(200)) < 0) {
            throw new IllegalArgumentException("Minimum withdrawal is ₹200");
        }

        BigDecimal totalEarnedInterest = investmentRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(Investment::getInterestEarned)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal alreadyWithdrawn = withdrawalRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(w -> !"REJECTED".equals(w.getStatus()))
                .map(WithdrawalRequest::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal availableInterest = totalEarnedInterest.subtract(alreadyWithdrawn).max(BigDecimal.ZERO);
        if (amount.compareTo(availableInterest) > 0) {
            throw new IllegalArgumentException(
                    "Insufficient withdrawable interest. Available earned interest: ₹" + availableInterest);
        }

        walletService.debitForWithdrawal(user, amount, "Withdrawal request", "WDR-REQ");

        WithdrawalRequest wdr = new WithdrawalRequest();
        wdr.setUser(user);
        wdr.setAmount(amount);
        wdr.setPayoutDetails(payoutDetails);
        wdr.setStatus("PENDING");
        withdrawalRepository.save(wdr);

        return ResponseEntity.ok(Map.of("message", "Withdrawal request submitted", "id", wdr.getId()));
    }

    @GetMapping("/transactions")
    public ResponseEntity<?> getTransactions(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> list = transactionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(t -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("id", t.getId());
                    m.put("transactionId", t.getTransactionId());
                    m.put("type", t.getType());
                    m.put("amount", t.getAmount());
                    m.put("status", t.getStatus());
                    m.put("description", t.getDescription());
                    m.put("createdAt", t.getCreatedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/customer/profile")
    public ResponseEntity<?> getProfile(@AuthenticationPrincipal User user) {
        CustomerProfile profile = profileRepository.findByUserId(user.getId()).orElse(new CustomerProfile());
        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail(),
                "mobileNumber", user.getMobileNumber(),
                "kycStatus", profile.getKycStatus()
        ));
    }

    @GetMapping("/customer/bank-accounts")
    public ResponseEntity<?> getBankAccounts(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> list = bankAccountRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(b -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("id", b.getId());
                    m.put("bankName", b.getBankName());
                    m.put("accountHolderName", b.getAccountHolderName());
                    m.put("accountNumber", b.getAccountNumber());
                    m.put("ifscCode", b.getIfscCode());
                    m.put("accountType", b.getAccountType());
                    m.put("branchName", b.getBranchName());
                    return m;
                }).toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/customer/bank-accounts")
    public ResponseEntity<?> addBankAccount(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> req) {
        BankAccount b = new BankAccount();
        b.setUser(user);
        b.setBankName(String.valueOf(req.get("bankName")));
        b.setAccountHolderName(String.valueOf(req.get("accountHolderName")));
        b.setAccountNumber(String.valueOf(req.get("accountNumber")));
        b.setIfscCode(String.valueOf(req.get("ifscCode")).toUpperCase());
        b.setAccountType(req.get("accountType") != null ? String.valueOf(req.get("accountType")) : "Savings");
        b.setBranchName(req.get("branchName") != null ? String.valueOf(req.get("branchName")) : "");
        bankAccountRepository.save(b);
        return ResponseEntity.ok(Map.of("id", b.getId(), "message", "Bank account saved"));
    }

    @DeleteMapping("/customer/bank-accounts/{id}")
    public ResponseEntity<?> deleteBankAccount(@AuthenticationPrincipal User user, @PathVariable Long id) {
        BankAccount b = bankAccountRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bank account not found"));
        if (!b.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }
        bankAccountRepository.delete(b);
        return ResponseEntity.ok(Map.of("message", "Bank account deleted"));
    }
}
