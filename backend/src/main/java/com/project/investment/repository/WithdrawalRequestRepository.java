package com.project.investment.repository;

import com.project.investment.entity.WithdrawalRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WithdrawalRequestRepository extends JpaRepository<WithdrawalRequest, Long> {
    List<WithdrawalRequest> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<WithdrawalRequest> findAllByOrderByCreatedAtDesc();
    long countByUserIdAndStatus(Long userId, String status);
    long countByStatus(String status);
}
