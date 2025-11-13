package fpt.edugen_be.repository;
import fpt.edugen_be.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AccountRepository extends JpaRepository<Account, UUID> {
    
    boolean existsByUsername(String username);

    Optional<Account> findByUsername(String username);

    Optional<Account> findByEmail(String email);
    
    boolean existsByEmail(String email);

    List<Account> findByRoleRoleNameAndDeletedFalse(String roleName);

}
