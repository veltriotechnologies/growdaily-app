package com.project.investment.repository;

import com.project.investment.entity.InvestmentPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvestmentPlanRepository extends JpaRepository<InvestmentPlan, Long> {
    List<InvestmentPlan> findByActiveTrue();
}
