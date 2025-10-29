package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AccountRepository extends JpaRepository<Account, UUID> {
    boolean existsByUsername(String admin);

    Account findByUsername(String adminUsername);
}
