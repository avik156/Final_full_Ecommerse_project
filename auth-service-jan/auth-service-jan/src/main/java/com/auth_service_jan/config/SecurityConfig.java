package com.auth_service_jan.config;

import com.auth_service_jan.service.CustomerUserDetailsService;
import com.auth_service_jan.service.JWTFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final CustomerUserDetailsService customerUserDetailsService;
    private final JWTFilter filter;

    public SecurityConfig(
            CustomerUserDetailsService customerUserDetailsService,
            JWTFilter filter
    ) {
        this.customerUserDetailsService = customerUserDetailsService;
        this.filter = filter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .authorizeHttpRequests(req -> req

                        // Public authentication APIs
                        .requestMatchers(
                                "/api/v1/auth/login",
                                "/api/v1/auth/customer_signup",
                                "/api/v1/auth/store_signup"
                        ).permitAll()

                        // Protected APIs
                        .requestMatchers("/api/v1/message/welcome")
                        .hasAnyRole("DOCTOR", "PATIENT")

                        .requestMatchers("/api/v1/message/hello")
                        .hasRole("PATIENT")

                        .anyRequest()
                        .authenticated()
                )

                .addFilterBefore(
                        filter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public PasswordEncoder getEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider authenticationProvider(
            CustomerUserDetailsService customerUserDetailsService,
            PasswordEncoder passwordEncoder
    ) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(customerUserDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config
    ) throws Exception {

        return config.getAuthenticationManager();
    }
}