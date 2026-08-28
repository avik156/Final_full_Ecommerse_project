package com.auth_service_jan.repository;

import com.auth_service_jan.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
     User findByUserName(String userName);
     User findByEmail(String email);
     boolean existsByUserName(String userName);
     boolean existsByEmail(String email);
}