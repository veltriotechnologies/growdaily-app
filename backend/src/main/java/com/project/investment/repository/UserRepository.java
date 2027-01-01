package com.project.investment.repository;

import com.project.investment.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRoleName(String roleName);
    List<User> findByRoleNameAndNameContainingIgnoreCaseOrRoleNameAndEmailContainingIgnoreCase(
        String role1, String name, String role2, String email);
    long countByRoleName(String roleName);
}
