package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.dto.request.GradeRequest;
import fpt.edugen_be.dto.response.GradeResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.service.GradeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class GradeServiceImpl implements GradeService {

    private final GradeRepository gradeRepository;

    @Override
    public List<GradeResponse> getAll() {
        return gradeRepository.findAll().stream()
                .filter(grade -> !grade.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public GradeResponse getById(Long id) {
        log.info(GradeConstant.LOG_INFO_SHOWING_GRADE, id);
        Grade grade = getGradeEntityById(id);
        return toResponse(grade);
    }

    @Override
    public Grade getGradeEntityById(Long id) {
        return gradeRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, id);
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });
    }

    @Override
    public void create(GradeRequest request) {
        log.info(GradeConstant.LOG_INFO_CREATING_GRADE, request.getGradeName());

        Grade grade = toEntity(request);
        Grade savedGrade = gradeRepository.save(grade);
        log.info(GradeConstant.LOG_SUCCESS_CREATE_GRADE, savedGrade.getGradeId());
    }

    @Override
    public void update(Long id, GradeRequest request) {
        log.info(GradeConstant.LOG_INFO_UPDATING_GRADE, id);

        Grade grade = getGradeEntityById(id);
        updateEntity(request, grade);

        gradeRepository.save(grade);
        log.info(GradeConstant.LOG_SUCCESS_UPDATE_GRADE, id);
    }

    @Override
    public void delete(Long id) {
        log.info(GradeConstant.LOG_INFO_DELETING_GRADE, id);

        Grade grade = getGradeEntityById(id);
        grade.setDeleted(true);
        gradeRepository.save(grade);

        log.info(GradeConstant.LOG_SUCCESS_DELETE_GRADE, id);
    }

    @Override
    public void restore(Long id) {
        log.info(GradeConstant.LOG_INFO_RESTORING_GRADE, id);

        Grade grade = getGradeEntityById(id);
        if (!grade.isDeleted()) {
            log.warn(GradeConstant.LOG_FAILED_RESTORE_GRADE, id);
            throw new IllegalStateException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_DELETED);
        }
        grade.setDeleted(false);
        gradeRepository.save(grade);

        log.info(GradeConstant.LOG_SUCCESS_RESTORE_GRADE, id);
    }


    private Grade toEntity(GradeRequest request) {
        return Grade.builder()
                .gradeName(request.getGradeName())
                .gradeLevel(request.getGradeLevel())
                .curriculumType(request.getCurriculumType())
                .description(request.getDescription())
                .status(request.getStatus())
                .build();
    }

    private void updateEntity(GradeRequest request, Grade grade) {
        if (request.getGradeName() != null) {
            grade.setGradeName(request.getGradeName());
        }
        if (request.getGradeLevel() != null) {
            grade.setGradeLevel(request.getGradeLevel());
        }
        if (request.getCurriculumType() != null) {
            grade.setCurriculumType(request.getCurriculumType());
        }
        if (request.getDescription() != null) {
            grade.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            grade.setStatus(request.getStatus());
        }
    }

    private GradeResponse toResponse(Grade grade) {
        return GradeResponse.builder()
                .gradeId(grade.getGradeId())
                .gradeName(grade.getGradeName())
                .gradeLevel(grade.getGradeLevel())
                .curriculumType(grade.getCurriculumType())
                .description(grade.getDescription())
                .status(grade.getStatus())
                .createdAt(grade.getCreatedAt())
                .updatedAt(grade.getUpdatedAt())
                .build();
    }
}
