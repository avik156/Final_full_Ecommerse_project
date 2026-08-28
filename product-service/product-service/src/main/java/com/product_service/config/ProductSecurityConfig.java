package com.product_service.config;

import com.product_service.filter.JwtFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class ProductSecurityConfig {

    @Autowired
    private JwtFilter filter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .authorizeHttpRequests(req -> req

                        // Public APIs
                        .requestMatchers(
                                "/api/v1/product/list/categories",
                                "/api/v1/product/list/search",
                                "/api/v1/product/*"
                        ).permitAll()

                        // Store only
                        .requestMatchers("/api/v1/product/add")
                        .hasRole("STORE")

                        // Other APIs
                        .anyRequest()
                        .authenticated()
                )

                .addFilterBefore(
                        filter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}