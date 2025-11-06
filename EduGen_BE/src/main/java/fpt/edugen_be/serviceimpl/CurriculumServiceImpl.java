package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.CurriculumConstant;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.dto.request.CurriculumRequest;
import fpt.edugen_be.dto.response.CurriculumResponse;
import fpt.edugen_be.entity.Curriculum;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.CurriculumRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.service.CurriculumService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CurriculumServiceImpl implements CurriculumService {

    private final CurriculumRepository curriculumRepository;
    private final GradeRepository gradeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumResponse> getAll() {
        return curriculumRepository.findByIsDeletedFalse().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumResponse> getByGradeId(Long gradeId) {
        return curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(gradeId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CurriculumResponse getById(Long id) {
        log.info(CurriculumConstant.LOG_INFO_SHOWING_CURRICULUM, id);
        Curriculum curriculum = getCurriculumEntityById(id);
        return mapToResponse(curriculum);
    }

    @Override
    public CurriculumResponse create(CurriculumRequest request) {
        log.info(CurriculumConstant.LOG_INFO_CREATING_CURRICULUM, request.getName());
        
        // Check if name already exists for this grade
        Curriculum existing = curriculumRepository.findByNameAndGradeGradeIdAndIsDeletedFalse(
                request.getName(), request.getGradeId());
        if (existing != null) {
            log.warn(CurriculumConstant.LOG_FAILED_CREATE_CURRICULUM, request.getName());
            throw new IllegalStateException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_ALREADY_EXISTS);
        }

        Curriculum curriculum = mapToEntity(request);
        curriculum.setDeleted(false);
        curriculum.setActive(true);
        Curriculum savedCurriculum = curriculumRepository.save(curriculum);
        log.info(CurriculumConstant.LOG_SUCCESS_CREATE_CURRICULUM, savedCurriculum.getId());
        return mapToResponse(savedCurriculum);
    }

    @Override
    public CurriculumResponse update(Long id, CurriculumRequest request) {
        log.info(CurriculumConstant.LOG_INFO_UPDATING_CURRICULUM, id);
        
        Curriculum curriculum = getCurriculumEntityById(id);

        // Check if name is being changed and already exists
        if (!curriculum.getName().equals(request.getName())) {
            Curriculum existing = curriculumRepository.findByNameAndGradeGradeIdAndIsDeletedFalse(
                    request.getName(), request.getGradeId());
            if (existing != null && !existing.getId().equals(id)) {
                log.warn(CurriculumConstant.LOG_FAILED_UPDATE_CURRICULUM, request.getName());
                throw new IllegalStateException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_ALREADY_EXISTS);
            }
        }

        mapUpdateToEntity(request, curriculum);
        Curriculum updatedCurriculum = curriculumRepository.save(curriculum);
        log.info(CurriculumConstant.LOG_SUCCESS_UPDATE_CURRICULUM, updatedCurriculum.getId());
        return mapToResponse(updatedCurriculum);
    }

    @Override
    public void delete(Long id) {
        log.info(CurriculumConstant.LOG_INFO_DELETING_CURRICULUM, id);
        
        Curriculum curriculum = getCurriculumEntityById(id);
        curriculum.setDeleted(true);
        curriculumRepository.save(curriculum);
        
        log.info(CurriculumConstant.LOG_SUCCESS_DELETE_CURRICULUM, id);
    }

    @Override
    public CurriculumResponse restore(Long id) {
        log.info(CurriculumConstant.LOG_INFO_RESTORING_CURRICULUM, id);
        
        Curriculum curriculum = getCurriculumEntityById(id);
        if (!curriculum.isDeleted()) {
            log.warn(CurriculumConstant.LOG_FAILED_RESTORE_CURRICULUM, id);
            throw new IllegalStateException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_NOT_DELETED);
        }
        curriculum.setDeleted(false);
        Curriculum restoredCurriculum = curriculumRepository.save(curriculum);
        log.info(CurriculumConstant.LOG_SUCCESS_RESTORE_CURRICULUM, restoredCurriculum.getId());
        return mapToResponse(restoredCurriculum);
    }

    // Helper methods
    private Curriculum getCurriculumEntityById(Long id) {
        return curriculumRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> {
                    log.warn(CurriculumConstant.LOG_FAILED_CURRICULUM_NOT_FOUND, id);
                    return new ResourceNotFoundException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_NOT_FOUND);
                });
    }

    // Mapping methods
    private Curriculum mapToEntity(CurriculumRequest request) {
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(CurriculumConstant.MESSAGE_FAILED_GRADE_NOT_FOUND);
                });

        return Curriculum.builder()
                .grade(grade)
                .name(request.getName())
                .curriculumType(request.getCurriculumType())
                .academicYear(request.getAcademicYear())
                .semester(request.getSemester())
                .description(request.getDescription())
                .build();
    }

    private CurriculumResponse mapToResponse(Curriculum curriculum) {
        return CurriculumResponse.builder()
                .id(curriculum.getId())
                .gradeId(curriculum.getGrade() != null ? curriculum.getGrade().getGradeId() : null)
                .gradeName(curriculum.getGrade() != null ? curriculum.getGrade().getGradeName() : null)
                .name(curriculum.getName())
                .curriculumType(curriculum.getCurriculumType())
                .academicYear(curriculum.getAcademicYear())
                .semester(curriculum.getSemester())
                .description(curriculum.getDescription())
                .isDeleted(curriculum.isDeleted())
                .isActive(curriculum.isActive())
                .createdAt(curriculum.getCreatedAt())
                .updatedAt(curriculum.getUpdatedAt())
                .build();
    }

    private void mapUpdateToEntity(CurriculumRequest request, Curriculum curriculum) {
        if (request.getGradeId() != null && 
            (curriculum.getGrade() == null || !curriculum.getGrade().getGradeId().equals(request.getGradeId()))) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> {
                        log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                        return new ResourceNotFoundException(CurriculumConstant.MESSAGE_FAILED_GRADE_NOT_FOUND);
                    });
            curriculum.setGrade(grade);
        }
        curriculum.setName(request.getName());
        curriculum.setCurriculumType(request.getCurriculumType());
        curriculum.setAcademicYear(request.getAcademicYear());
        curriculum.setSemester(request.getSemester());
        if (request.getDescription() != null) {
            curriculum.setDescription(request.getDescription());
        }
    }
}


