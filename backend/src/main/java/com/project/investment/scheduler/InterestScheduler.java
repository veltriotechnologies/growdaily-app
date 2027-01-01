package com.project.investment.scheduler;

import com.project.investment.entity.InterestTransaction;
import com.project.investment.entity.Investment;
import com.project.investment.repository.InterestTransactionRepository;
import com.project.investment.repository.InvestmentRepository;
import com.project.investment.service.WalletService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Component
public class InterestScheduler {

    private final InvestmentRepository investmentRepository;
    private final InterestTransactionRepository interestTransactionRepository;
    private final WalletService walletService;

    public InterestScheduler(
            InvestmentRepository investmentRepository,
            InterestTransactionRepository interestTransactionRepository,
            WalletService walletService) {
        this.investmentRepository = investmentRepository;
        this.interestTransactionRepository = interestTransactionRepository;
        this.walletService = walletService;
    }

    @Scheduled(cron = "0 5 0 * * *")
    @Transactional
    public void creditDailyInterest() {
        LocalDate today = LocalDate.now();
        List<Investment> activeInvestments = investmentRepository.findByStatus("ACTIVE");

        for (Investment inv : activeInvestments) {
            if (interestTransactionRepository.existsByInvestmentIdAndCreditedDate(inv.getId(), today)) {
                continue;
            }

            BigDecimal dailyInterest = calculateDailyInterest(inv);

            if (dailyInterest.compareTo(BigDecimal.ZERO) > 0) {
                walletService.credit(
                        inv.getUser(),
                        dailyInterest,
                        "INTEREST_CREDIT",
                        "Interest for " + inv.getPlan().getName() + " (#" + inv.getId() + ")",
                        "INV-" + inv.getId()
                );

                InterestTransaction itx = new InterestTransaction();
                itx.setInvestment(inv);
                itx.setUser(inv.getUser());
                itx.setAmount(dailyInterest);
                itx.setCreditedDate(today);
                interestTransactionRepository.save(itx);

                inv.setInterestEarned(inv.getInterestEarned().add(dailyInterest));
                inv.setLastInterestCreditedDate(today);
            }

            if (!today.isBefore(inv.getMaturityDate())) {
                inv.setStatus("MATURED");
                walletService.credit(
                        inv.getUser(),
                        inv.getAmount(),
                        "REFUND",
                        "Principal matured for " + inv.getPlan().getName() + " (#" + inv.getId() + ")",
                        "MAT-" + inv.getId()
                );
            }
            investmentRepository.save(inv);
        }
    }

    private BigDecimal calculateDailyInterest(Investment inv) {
        String planName = inv.getPlan() != null && inv.getPlan().getName() != null
                ? inv.getPlan().getName().toLowerCase()
                : "";
        long amount = inv.getAmount() != null ? inv.getAmount().longValue() : 0L;

        if (planName.contains("daily")) {
            if (amount == 10000L) return BigDecimal.valueOf(200);
            if (amount == 20000L) return BigDecimal.valueOf(550);
            if (amount == 40000L) return BigDecimal.valueOf(1200);
            if (amount == 50000L) return BigDecimal.valueOf(1400);
            if (amount == 100000L) return BigDecimal.valueOf(3000);
        } else if (planName.contains("weekly")) {
            BigDecimal weeklyInHand = null;
            if (amount == 10000L) weeklyInHand = BigDecimal.valueOf(2100);
            else if (amount == 20000L) weeklyInHand = BigDecimal.valueOf(4200);
            else if (amount == 40000L) weeklyInHand = BigDecimal.valueOf(9000);
            else if (amount == 50000L) weeklyInHand = BigDecimal.valueOf(10500);
            else if (amount == 100000L) weeklyInHand = BigDecimal.valueOf(22000);
            if (weeklyInHand != null) {
                return weeklyInHand.divide(BigDecimal.valueOf(7), 2, RoundingMode.HALF_UP);
            }
        } else if (planName.contains("monthly")) {
            BigDecimal monthlyInHand = null;
            if (amount == 10000L) monthlyInHand = BigDecimal.valueOf(10500);
            else if (amount == 20000L) monthlyInHand = BigDecimal.valueOf(21500);
            else if (amount == 40000L) monthlyInHand = BigDecimal.valueOf(42000);
            else if (amount == 50000L) monthlyInHand = BigDecimal.valueOf(52500);
            else if (amount == 100000L) monthlyInHand = BigDecimal.valueOf(104500);
            if (monthlyInHand != null) {
                return monthlyInHand.divide(BigDecimal.valueOf(30), 2, RoundingMode.HALF_UP);
            }
        }

        return inv.getAmount()
                .multiply(inv.getInterestRate())
                .divide(BigDecimal.valueOf(100 * 30L), 2, RoundingMode.HALF_UP);
    }
}
