package com.project.investment.repository;

import com.project.investment.entity.Investment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvestmentRepository extends JpaRepository<Investment, Long> {
    List<Investment> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Investment> findByUserIdAndStatus(Long userId, String status);
    List<Investment> findByStatus(String status);
    long countByStatus(String status);
}
