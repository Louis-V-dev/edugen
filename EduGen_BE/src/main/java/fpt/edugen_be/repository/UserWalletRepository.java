package fpt.edugen_be.repository;

import fpt.edugen_be.entity.UserWallet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserWalletRepository extends JpaRepository<UserWallet, Long> {
    
    // Spring Data JPA method naming convention - automatically creates query
    Optional<UserWallet> findByUser_IdAndIsDeletedFalse(Long userId);
    
    boolean existsByUser_IdAndIsDeletedFalse(Long userId);
}


