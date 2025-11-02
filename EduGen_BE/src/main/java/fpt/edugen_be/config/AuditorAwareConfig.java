package fpt.edugen_be.config;

import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

/**
 * Configuration class để tự động set createdBy và updatedBy trong BaseEntity
 * 
 * Cách hoạt động:
 * 1. BaseEntity có @EntityListeners(AuditingEntityListener.class) và @CreatedBy, @LastModifiedBy
 * 2. Khi save entity, Spring Data JPA sẽ gọi getCurrentAuditor() để lấy current user
 * 3. Bean này implements AuditorAware<String> để cung cấp username của user đang thực hiện thao tác
 * 4. Username được lấy từ SecurityContext (Spring Security)
 */
@Component
public class AuditorAwareConfig implements AuditorAware<String> {

    /**
     * Lấy username của user đang thực hiện thao tác
     * @return Username của user đang đăng nhập, hoặc "SYSTEM" nếu không có user
     */
    @Override
    public Optional<String> getCurrentAuditor() {
        // Lấy authentication từ SecurityContext (được set bởi Spring Security khi user đăng nhập)
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        // Nếu không có authentication hoặc chưa được authenticate -> trả về "SYSTEM"
        if (authentication == null || !authentication.isAuthenticated()) {
            return Optional.of("SYSTEM");
        }

        // Lấy username từ authentication object
        String username = authentication.getName();
        
        // Nếu là anonymousUser (request không có JWT token) -> trả về "SYSTEM"
        if ("anonymousUser".equals(username)) {
            return Optional.of("SYSTEM");
        }

        // Trả về username thực sự của user đang đăng nhập
        return Optional.of(username);
    }
}

