package fpt.edugen_be.repository;

import fpt.edugen_be.entity.MatrixDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface MatrixDetailRepository extends JpaRepository<MatrixDetail, Long>, JpaSpecificationExecutor<MatrixDetail> {
}
