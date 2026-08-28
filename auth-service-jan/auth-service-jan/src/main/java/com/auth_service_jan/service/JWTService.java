package com.auth_service_jan.service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import org.springframework.stereotype.Service;

import java.util.Date;

@Service
public class JWTService {

    private static final String SECRET_KEY =
            "my-super-secret-key";

    private static final long EXPIRATION_TIME =
            86400000;


    // ==========================================
    // GENERATE TOKEN
    // ==========================================

    public String generateToken(
            String userName,
            Long userId,
            String role
    ) {

        return JWT.create()

                .withSubject(userName)

                .withClaim(
                        "userId",
                        userId
                )

                .withClaim(
                        "role",
                        role
                )

                .withIssuedAt(
                        new Date()
                )

                .withExpiresAt(
                        new Date(
                                System.currentTimeMillis()
                                        + EXPIRATION_TIME
                        )
                )

                .sign(
                        Algorithm.HMAC256(
                                SECRET_KEY
                        )
                );
    }


    // ==========================================
    // VALIDATE TOKEN
    // ==========================================

    public String validateTokenAndRetrieveSubject(
            String token
    ) {

        return JWT.require(
                        Algorithm.HMAC256(SECRET_KEY)
                )
                .build()
                .verify(token)
                .getSubject();
    }


    // ==========================================
    // GET USER ID
    // ==========================================

    public Long getUserId(
            String token
    ) {

        return JWT.require(
                        Algorithm.HMAC256(SECRET_KEY)
                )
                .build()
                .verify(token)
                .getClaim("userId")
                .asLong();
    }
}