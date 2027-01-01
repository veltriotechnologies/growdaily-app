package com.project.investment.service;

import com.project.investment.entity.User;
import com.project.investment.entity.Wallet;
import com.project.investment.entity.WalletTransaction;
import com.project.investment.repository.WalletRepository;
import com.project.investment.repository.WalletTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class WalletService {

    private final WalletRepository walletRepository;
    private final WalletTransactionRepository transactionRepository;

    public WalletService(WalletRepository walletRepository, WalletTransactionRepository transactionRepository) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public Wallet credit(User user, BigDecimal amount, String type, String description, String referenceId) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        Wallet wallet = walletRepository.findByUserIdForUpdate(user.getId())
                .orElseThrow(() -> new IllegalStateException("Wallet not found"));

        wallet.setBalance(wallet.getBalance().add(amount));
        wallet.setAvailableWithdrawalBalance(wallet.getAvailableWithdrawalBalance().add(amount));
        walletRepository.save(wallet);

        recordTransaction(user, amount, type, description, "COMPLETED", referenceId);
        return wallet;
    }

    @Transactional
    public Wallet debitForInvestment(User user, BigDecimal amount, String description, String referenceId) {
        Wallet wallet = walletRepository.findByUserIdForUpdate(user.getId())
                .orElseThrow(() -> new IllegalStateException("Wallet not found"));

        if (wallet.getBalance().compareTo(amount) < 0) {
            throw new IllegalArgumentException("Insufficient wallet balance");
        }

        wallet.setBalance(wallet.getBalance().subtract(amount));
        BigDecimal newAvail = wallet.getAvailableWithdrawalBalance().subtract(amount);
        wallet.setAvailableWithdrawalBalance(newAvail.max(BigDecimal.ZERO));
        walletRepository.save(wallet);

        recordTransaction(user, amount, "INVESTMENT", description, "COMPLETED", referenceId);
        return wallet;
    }

    @Transactional
    public Wallet debitForWithdrawal(User user, BigDecimal amount, String description, String referenceId) {
        Wallet wallet = walletRepository.findByUserIdForUpdate(user.getId())
                .orElseThrow(() -> new IllegalStateException("Wallet not found"));

        if (wallet.getAvailableWithdrawalBalance().compareTo(amount) < 0) {
            throw new IllegalArgumentException("Insufficient available withdrawal balance");
        }

        wallet.setBalance(wallet.getBalance().subtract(amount));
        wallet.setAvailableWithdrawalBalance(wallet.getAvailableWithdrawalBalance().subtract(amount));
        walletRepository.save(wallet);

        recordTransaction(user, amount, "WITHDRAWAL", description, "COMPLETED", referenceId);
        return wallet;
    }

    private void recordTransaction(User user, BigDecimal amount, String type, String description, String status, String referenceId) {
        WalletTransaction tx = new WalletTransaction();
        tx.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase());
        tx.setUser(user);
        tx.setAmount(amount);
        tx.setType(type);
        tx.setDescription(description);
        tx.setStatus(status);
        tx.setReferenceId(referenceId);
        transactionRepository.save(tx);
    }
}
