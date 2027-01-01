package com.project.investment.controller;

import com.project.investment.entity.*;
import com.project.investment.repository.*;
import com.project.investment.security.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final WalletRepository walletRepository;
    private final CustomerProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepository,
            RoleRepository roleRepository,
            WalletRepository walletRepository,
            CustomerProfileRepository profileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.walletRepository = walletRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    @Transactional
    public ResponseEntity<?> register(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        if (email == null || userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already registered");
        }
        Role customerRole = roleRepository.findByName("CUSTOMER")
                .orElseThrow(() -> new IllegalStateException("CUSTOMER role not found"));

        User user = new User();
        user.setName(req.get("name"));
        user.setEmail(email);
        user.setMobileNumber(req.get("mobileNumber"));
        user.setPassword(passwordEncoder.encode(req.get("password")));
        user.setRole(customerRole);
        user.setActive(true);
        userRepository.save(user);

        Wallet wallet = new Wallet();
        wallet.setUser(user);
        walletRepository.save(wallet);

        CustomerProfile profile = new CustomerProfile();
        profile.setUser(user);
        profileRepository.save(profile);

        String token = jwtService.generateToken(user.getEmail(), customerRole.getName(), user.getId());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "role", customerRole.getName()
                )
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        User user = userRepository.findByEmail(req.get("email"))
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!user.isActive()) {
            throw new IllegalStateException("Account is suspended");
        }
        if (!passwordEncoder.matches(req.get("password"), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        String roleName = user.getRole().getName();
        String token = jwtService.generateToken(user.getEmail(), roleName, user.getId());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "role", roleName
                )
        ));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> req) {
        return ResponseEntity.ok(Map.of("message", "Password reset instructions sent if account exists"));
    }
}
