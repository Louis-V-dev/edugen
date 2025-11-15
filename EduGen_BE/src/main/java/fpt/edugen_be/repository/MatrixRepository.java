package fpt.edugen_be.repository;

import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.enums.AssessmentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatrixRepository extends JpaRepository<Matrix, Long>, JpaSpecificationExecutor<Matrix> {
    long countByGrade_GradeIdAndAssessmentTypeAndIsDeletedFalseAndIsActiveTrue(Long gradeId, AssessmentType assessmentType);

    @Query("select count(m) from Matrix m where m.grade.gradeId = :gradeId and m.assessmentType = :assessmentType and m.isDeleted = false and m.isActive = true and m.id <> :excludeId")
    long countActiveByScopeExcludingId(@Param("gradeId") Long gradeId,
                                       @Param("assessmentType") AssessmentType assessmentType,
                                       @Param("excludeId") Long excludeId);

    @Query("select count(m) from Matrix m where m.grade.gradeId = :gradeId and m.assessmentType = :assessmentType and m.createdById = :createdById and m.isDeleted = false and m.isActive = true")
    long countActiveByScopeAndCreator(@Param("gradeId") Long gradeId,
                                      @Param("assessmentType") AssessmentType assessmentType,
                                      @Param("createdById") Long createdById);

    @Query("select count(m) from Matrix m where m.grade.gradeId = :gradeId and m.assessmentType = :assessmentType and m.createdById = :createdById and m.isDeleted = false and m.isActive = true and m.id <> :excludeId")
    long countActiveByScopeAndCreatorExcludingId(@Param("gradeId") Long gradeId,
                                                 @Param("assessmentType") AssessmentType assessmentType,
                                                 @Param("createdById") Long createdById,
                                                 @Param("excludeId") Long excludeId);

    List<Matrix> findByCreatedByIdAndIsDeletedFalse(Long createdById);

}
