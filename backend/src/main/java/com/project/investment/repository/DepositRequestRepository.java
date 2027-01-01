package com.project.investment.repository;

import com.project.investment.entity.DepositRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DepositRequestRepository extends JpaRepository<DepositRequest, Long> {
    List<DepositRequest> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<DepositRequest> findAllByOrderByCreatedAtDesc();
    boolean existsByUpiTransactionId(String upiTransactionId);
    long countByUserIdAndStatus(Long userId, String status);
    long countByStatus(String status);
}
