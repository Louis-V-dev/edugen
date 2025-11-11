package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Matrix;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

@Repository
public interface MatrixRepository extends JpaRepository<Matrix, Long>, JpaSpecificationExecutor<Matrix> {
}
