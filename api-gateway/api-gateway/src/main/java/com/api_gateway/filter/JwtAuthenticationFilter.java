package com.api_gateway.filter;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;

import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;

import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    private static final String SECRET_KEY = "my-super-secret-key";

    /*
     * ==============================
     * PUBLIC APIs
     * ==============================
     */
    private static final List<String> openApiEndpoints = List.of(

            // Auth
            "/api/v1/auth/login",
            "/api/v1/auth/store_signup",
            "/api/v1/auth/customer_signup",

            // Products
            "/api/v1/product/list/categories",
            "/api/v1/product/list/search",

            //Cart
            "/api/v1/cart/add"
    );

    /*
     * ==============================
     * PROTECTED APIs + ROLES
     * ==============================
     */
    private static final Map<String, List<String>> protectedEndpointsWithRoles = Map.of(

            // Store only
            "/api/v1/product/add",
            List.of("ROLE_STORE")
    );


    @Override
    public Mono<Void> filter(
            ServerWebExchange exchange,
            GatewayFilterChain chain) {

        String requestPath =
                exchange.getRequest()
                        .getURI()
                        .getPath();


        /*
         * ========================================
         * 1. PUBLIC PRODUCT DETAILS
         * ========================================
         *
         * /api/v1/product/1
         * /api/v1/product/2
         * /api/v1/product/3
         *
         * Product details are publicly accessible.
         */
        if (requestPath.matches("/api/v1/product/[0-9]+")) {

            return chain.filter(exchange);
        }


        /*
         * ========================================
         * 2. OTHER PUBLIC APIs
         * ========================================
         */
        if (isPublicEndpoint(requestPath)) {

            return chain.filter(exchange);
        }


        /*
         * ========================================
         * 3. CHECK AUTHORIZATION HEADER
         * ========================================
         */

        String authHeader =
                exchange.getRequest()
                        .getHeaders()
                        .getFirst("Authorization");


        if (authHeader == null ||
                !authHeader.startsWith("Bearer ")) {

            exchange.getResponse()
                    .setStatusCode(HttpStatus.UNAUTHORIZED);

            return exchange.getResponse()
                    .setComplete();
        }


        /*
         * ========================================
         * 4. EXTRACT JWT
         * ========================================
         */

        String token = authHeader.substring(7);


        try {

            DecodedJWT jwt =
                    JWT.require(
                                    Algorithm.HMAC256(SECRET_KEY)
                            )
                            .build()
                            .verify(token);


            /*
             * ====================================
             * 5. GET ROLE
             * ====================================
             */

            String role =
                    jwt.getClaim("role")
                            .asString();


            System.out.println(
                    "Request path: " + requestPath
            );

            System.out.println(
                    "Role from token: " + role
            );


            /*
             * ====================================
             * 6. CHECK ROLE
             * ====================================
             */

            if (!isAuthorized(requestPath, role)) {

                exchange.getResponse()
                        .setStatusCode(HttpStatus.FORBIDDEN);

                return exchange.getResponse()
                        .setComplete();
            }


            /*
             * ====================================
             * 7. PASS USER ROLE DOWNSTREAM
             * ====================================
             */

            exchange =
                    exchange.mutate()
                            .request(request ->
                                    request.header(
                                            "X-User-Role",
                                            role
                                    )
                            )
                            .build();


        } catch (JWTVerificationException e) {

            System.out.println(
                    "Invalid JWT: " + e.getMessage()
            );

            exchange.getResponse()
                    .setStatusCode(
                            HttpStatus.UNAUTHORIZED
                    );

            return exchange.getResponse()
                    .setComplete();
        }


        return chain.filter(exchange);
    }


    /*
     * ============================================
     * PUBLIC ENDPOINT CHECK
     * ============================================
     */

//    private boolean isPublicEndpoint(String path) {
//
//        return openApiEndpoints
//                .stream()
//                .anyMatch(
//                        path::equalsIgnoreCase
//                );
//    }

    private boolean isPublicEndpoint(String path) {

        if (path.equalsIgnoreCase("/api/v1/auth/login")) {
            return true;
        }

        if (path.equalsIgnoreCase("/api/v1/auth/store_signup")) {
            return true;
        }

        if (path.equalsIgnoreCase("/api/v1/auth/customer_signup")) {
            return true;
        }

        if (path.equalsIgnoreCase("/api/v1/product/list/categories")) {
            return true;
        }

        if (path.equalsIgnoreCase("/api/v1/product/list/search")) {
            return true;
        }

        // Cart APIs
        if (path.startsWith("/api/v1/cart/")) {
            return true;
        }

        return false;
    }


    /*
     * ============================================
     * ROLE CHECK
     * ============================================
     */

    private boolean isAuthorized(
            String path,
            String role) {

        for (
                Map.Entry<String, List<String>> entry
                : protectedEndpointsWithRoles.entrySet()
        ) {

            String protectedPath =
                    entry.getKey();

            List<String> allowedRoles =
                    entry.getValue();


            if (path.startsWith(protectedPath)) {

                System.out.println(
                        "Matched protected path: "
                                + protectedPath
                                + " | Allowed roles: "
                                + allowedRoles
                );

                return allowedRoles.contains(role);
            }
        }


        /*
         * APIs not explicitly protected
         * are allowed after valid JWT.
         */

        return true;
    }


    @Override
    public int getOrder() {

        return -1;
    }
}