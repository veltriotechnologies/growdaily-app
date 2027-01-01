package com.project.investment.repository;

import com.project.investment.entity.PaymentConfiguration;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentConfigurationRepository extends JpaRepository<PaymentConfiguration, Long> {
}
