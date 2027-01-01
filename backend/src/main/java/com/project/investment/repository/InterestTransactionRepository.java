package com.project.investment.repository;

import com.project.investment.entity.InterestTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;

public interface InterestTransactionRepository extends JpaRepository<InterestTransaction, Long> {
    boolean existsByInvestmentIdAndCreditedDate(Long investmentId, LocalDate creditedDate);
}
