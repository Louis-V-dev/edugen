package fpt.edugen_be.security;

import fpt.edugen_be.constant.AuthConstant;
import fpt.edugen_be.entity.Account;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;

@Slf4j
@Component
public class JwtTokenProvider {

    @Value("${spring.jwt.key-secret}")
    private String secretKey;

    @Value("${spring.jwt.key-expiration-ms}")
    private int jwtExpirationInMs;

    @Value("${spring.jwt.refresh-expiration-ms:604800000}")
    private int refreshTokenExpirationInMs;

    private Key key;

    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(secretKey.getBytes());
    }

    public String generateToken(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);
        return Jwts.builder()
                .setSubject(userDetails.getUsername())
                .claim(AuthConstant.JWT_CLAIM_ROLE, userDetails.getAuthorities())
                .setExpiration(expiryDate)
                .setIssuedAt(now)
                .signWith(key)
                .compact();
    }

    public String generateTokenByAccount(Account account) {
        CustomUserDetails userDetails = new CustomUserDetails(account);
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        return Jwts.builder()
                .setSubject(userDetails.getUsername())
                .claim(AuthConstant.JWT_CLAIM_ROLE, userDetails.getAuthorities())
                .setExpiration(expiryDate)
                .setIssuedAt(now)
                .signWith(key)
                .compact();
    }

    public String getUsernameFromJWT(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key) // ký token bằng key
                .build()
                .parseClaimsJws(token)
                .getBody();
        return claims.getSubject();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.warn(AuthConstant.LOG_ERROR_INVALID_TOKEN, e.getMessage());
        }
        return false;
    }

    public String generateRefreshToken(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + refreshTokenExpirationInMs);
        return Jwts.builder()
                .setSubject(userDetails.getUsername())
                .claim(AuthConstant.JWT_CLAIM_TYPE, AuthConstant.JWT_TOKEN_TYPE_REFRESH)
                .setExpiration(expiryDate)
                .setIssuedAt(now)
                .signWith(key)
                .compact();
    }

    public String generateRefreshTokenByAccount(Account account) {
        CustomUserDetails userDetails = new CustomUserDetails(account);
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + refreshTokenExpirationInMs);

        return Jwts.builder()
                .setSubject(userDetails.getUsername())
                .claim(AuthConstant.JWT_CLAIM_TYPE, AuthConstant.JWT_TOKEN_TYPE_REFRESH)
                .setExpiration(expiryDate)
                .setIssuedAt(now)
                .signWith(key)
                .compact();
    }

    public boolean validateRefreshToken(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            // Kiểm tra xem token có phải là refresh token không
            String type = claims.get(AuthConstant.JWT_CLAIM_TYPE, String.class);
            return AuthConstant.JWT_TOKEN_TYPE_REFRESH.equals(type);
        } catch (JwtException | IllegalArgumentException e) {
            log.warn(AuthConstant.LOG_ERROR_INVALID_REFRESH_TOKEN, e.getMessage());
        }
        return false;
    }
}
