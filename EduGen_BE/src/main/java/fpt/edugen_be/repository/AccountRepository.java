package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AccountRepository extends JpaRepository<Account, UUID> {
    
    boolean existsByUsername(String username);

    @Query("SELECT a FROM Account a LEFT JOIN FETCH a.role WHERE a.username = :username")
    Account findByUsername(@Param("username") String username);

    @Query("SELECT a FROM Account a JOIN FETCH a.role WHERE a.email = :email")
    Optional<Account> findByEmail(@Param("email") String email);
    
    boolean existsByEmail(String email);

    @Query("SELECT a FROM Account a JOIN FETCH a.role WHERE a.role.roleName = :roleName AND a.deleted = false")
    List<Account> findAllByRoleName(@Param("roleName") String roleName);
    
    @Query("SELECT a FROM Account a JOIN FETCH a.role WHERE a.id = :userId")
    Optional<Account> findByIdWithRole(@Param("userId") UUID userId);
}
