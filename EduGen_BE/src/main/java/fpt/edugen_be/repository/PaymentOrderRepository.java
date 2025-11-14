package fpt.edugen_be.repository;

import fpt.edugen_be.entity.PaymentOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, Long> {
    
    Optional<PaymentOrder> findByOrderCodeAndIsDeletedFalse(String orderCode);
    
    Optional<PaymentOrder> findByVnpayTransactionIdAndIsDeletedFalse(String vnpayTransactionId);
}


