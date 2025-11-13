package fpt.edugen_be.repository;

import fpt.edugen_be.entity.OptionEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OptionRepository extends JpaRepository<OptionEntity, Long> {
    OptionEntity findByOptionIdAndIsDeletedFalse(Long optionId);
    OptionEntity findByOptionIdAndIsDeletedTrue(Long optionId);
    Page<OptionEntity> findByOptionTextContainingIgnoreCaseAndIsDeletedFalse(String keyword, Pageable pageable);
    Page<OptionEntity> findByIsDeletedFalse(Pageable pageable);
}
