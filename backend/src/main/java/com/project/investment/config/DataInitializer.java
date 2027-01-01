package com.project.investment.config;

import com.project.investment.entity.*;
import com.project.investment.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final InvestmentPlanRepository planRepository;
    private final PaymentConfigurationRepository paymentConfigRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            RoleRepository roleRepository,
            UserRepository userRepository,
            WalletRepository walletRepository,
            InvestmentPlanRepository planRepository,
            PaymentConfigurationRepository paymentConfigRepository,
            PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.walletRepository = walletRepository;
        this.planRepository = planRepository;
        this.paymentConfigRepository = paymentConfigRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        Role adminRole = roleRepository.findByName("ADMIN").orElseGet(() -> roleRepository.save(new Role("ADMIN")));
        roleRepository.findByName("CUSTOMER").orElseGet(() -> roleRepository.save(new Role("CUSTOMER")));

        if (!userRepository.existsByEmail("admin@finasset.com")) {
            User admin = new User();
            admin.setName("Platform Admin");
            admin.setEmail("admin@finasset.com");
            admin.setMobileNumber("9999999999");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRole(adminRole);
            admin.setActive(true);
            userRepository.save(admin);

            Wallet wallet = new Wallet();
            wallet.setUser(admin);
            walletRepository.save(wallet);
        }

        if (planRepository.count() == 0) {
            InvestmentPlan daily = new InvestmentPlan();
            daily.setName("Daily Flex Plan");
            daily.setPlanType("DAILY");
            daily.setInterestRate(new BigDecimal("1.50"));
            daily.setDurationDays(15);
            daily.setMinAmount(new BigDecimal("1000"));
            daily.setMaxAmount(new BigDecimal("100000"));
            daily.setCalculationFrequency("DAILY");
            planRepository.save(daily);

            InvestmentPlan weekly = new InvestmentPlan();
            weekly.setName("Weekly Growth Plan");
            weekly.setPlanType("WEEKLY");
            weekly.setInterestRate(new BigDecimal("3.50"));
            weekly.setDurationDays(30);
            weekly.setMinAmount(new BigDecimal("5000"));
            weekly.setMaxAmount(new BigDecimal("250000"));
            weekly.setCalculationFrequency("WEEKLY");
            planRepository.save(weekly);

            InvestmentPlan monthly = new InvestmentPlan();
            monthly.setName("Monthly Wealth Plan");
            monthly.setPlanType("MONTHLY");
            monthly.setInterestRate(new BigDecimal("8.00"));
            monthly.setDurationDays(90);
            monthly.setMinAmount(new BigDecimal("10000"));
            monthly.setMaxAmount(new BigDecimal("500000"));
            monthly.setCalculationFrequency("MONTHLY");
            planRepository.save(monthly);
        }

        if (paymentConfigRepository.count() == 0) {
            PaymentConfiguration cfg = new PaymentConfiguration();
            cfg.setUpiId("finasset.merchant@upi");
            cfg.setInstructions("Scan the QR code with any UPI app, complete the payment, and enter your 12-digit UTR.");
            cfg.setContactNumber("+91 9876543210");
            cfg.setDepositsEnabled(true);
            paymentConfigRepository.save(cfg);
        }
    }
}
