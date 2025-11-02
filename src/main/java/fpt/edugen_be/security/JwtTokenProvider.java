package fpt.edugen_be.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtTokenProvider {

    @Value("${spring.jwt.key-secret}")
    private String secret_key;

    @Value("${spring.jwt.key-expiration-ms}")
    private int jwtExpirationInMs;

    private Key key;

    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(secret_key.getBytes());
    }

    public String generateToken(Authentication authentication) {
        //lớp tự định nghĩa (implement UserDetails) để lưu thông tin user

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        Date now = new Date();

        //expiryDate: thời gian token hết hạn (current time + thời gian sống của token).
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        return Jwts.builder()
                .setSubject(userDetails.getUsername()) // thông tin chính của token
                .claim("role", userDetails.getAuthorities()) // thêm role vào payload, userDetails.getAuthorities(): lấy danh sách quyền của user
                .setExpiration(expiryDate) // thời gian hết hạn
                .setIssuedAt(now) // thời gian phát hành
                .signWith(key) // ký token bằng key
                .compact(); // trả về token dạng String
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
            System.out.println(e.getMessage());
        }
        return false;
    }
}
