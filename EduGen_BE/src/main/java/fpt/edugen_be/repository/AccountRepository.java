package fpt.edugen_be.repository;
import fpt.edugen_be.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    
    boolean existsByUsername(String username);

    Optional<Account> findByUsername(String username);

    Optional<Account> findByEmail(String email);
    
    boolean existsByEmail(String email);

    Optional<Account> findByResetToken(String resetToken);

    List<Account> findByRoleRoleNameAndIsDeletedFalse(String roleName);
    
    List<Account> findByRoleRoleName(String roleName);

}
