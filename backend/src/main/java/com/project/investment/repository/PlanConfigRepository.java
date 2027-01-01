package com.project.investment.repository;

import com.project.investment.entity.PlanConfig;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlanConfigRepository extends JpaRepository<PlanConfig, Long> {
}
