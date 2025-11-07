package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.CurriculumConstant;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.dto.request.CurriculumRequest;
import fpt.edugen_be.dto.request.CurriculumSemesterRequest;
import fpt.edugen_be.dto.response.CurriculumResponse;
import fpt.edugen_be.dto.response.CurriculumSemesterResponse;
import fpt.edugen_be.dto.response.LessonResponse;
import fpt.edugen_be.entity.Curriculum;
import fpt.edugen_be.entity.CurriculumSemester;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.enums.CurriculumStatus;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.CurriculumRepository;
import fpt.edugen_be.repository.CurriculumSemesterRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.service.CurriculumService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CurriculumServiceImpl implements CurriculumService {

    private final CurriculumRepository curriculumRepository;
    private final CurriculumSemesterRepository curriculumSemesterRepository;
    private final GradeRepository gradeRepository;
    private final LessonRepository lessonRepository;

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
        log.info(CurriculumConstant.LOG_INFO_CREATING_CURRICULUM, request.getCurriculumName());

        // Check if curriculum name already exists for this grade
        Curriculum existingByName = curriculumRepository.findByCurriculumNameAndGradeGradeIdAndIsDeletedFalse(
                request.getCurriculumName(), request.getGradeId());
        if (existingByName != null) {
            log.warn(CurriculumConstant.LOG_FAILED_CREATE_CURRICULUM, request.getCurriculumName());
            throw new IllegalStateException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_ALREADY_EXISTS);
        }

        // Check if curriculum code already exists
        if (request.getCurriculumCode() != null && !request.getCurriculumCode().isBlank()) {
            Curriculum existingByCode = curriculumRepository.findByCurriculumCodeAndIsDeletedFalse(
                    request.getCurriculumCode());
            if (existingByCode != null) {
                log.warn(CurriculumConstant.LOG_FAILED_CREATE_CURRICULUM, request.getCurriculumCode());
                throw new IllegalStateException("Mã giáo trình đã tồn tại");
            }
        }

        Curriculum curriculum = mapToEntity(request);
        curriculum.setDeleted(false);
        curriculum.setActive(true);

        // Save curriculum first to get ID
        Curriculum savedCurriculum = curriculumRepository.save(curriculum);

        // Create and save semesters if provided
        if (request.getSemesters() != null && !request.getSemesters().isEmpty()) {
            List<CurriculumSemester> semesters = new ArrayList<>();
            for (CurriculumSemesterRequest semesterRequest : request.getSemesters()) {
                CurriculumSemester semester = mapSemesterToEntity(semesterRequest, savedCurriculum);
                semester.setDeleted(false);
                semester.setActive(true);
                semesters.add(semester);
            }
            curriculumSemesterRepository.saveAll(semesters);
            savedCurriculum.setSemesters(semesters);
        }

        log.info(CurriculumConstant.LOG_SUCCESS_CREATE_CURRICULUM, savedCurriculum.getId());
        return mapToResponse(savedCurriculum);
    }

    @Override
    public CurriculumResponse update(Long id, CurriculumRequest request) {
        log.info(CurriculumConstant.LOG_INFO_UPDATING_CURRICULUM, id);

        Curriculum curriculum = getCurriculumEntityById(id);

        // Check if name is being changed and already exists
        if (!curriculum.getCurriculumName().equals(request.getCurriculumName())) {
            Curriculum existing = curriculumRepository.findByCurriculumNameAndGradeGradeIdAndIsDeletedFalse(
                    request.getCurriculumName(), request.getGradeId());
            if (existing != null && !existing.getId().equals(id)) {
                log.warn(CurriculumConstant.LOG_FAILED_UPDATE_CURRICULUM, request.getCurriculumName());
                throw new IllegalStateException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_ALREADY_EXISTS);
            }
        }

        // Check if code is being changed and already exists
        if (request.getCurriculumCode() != null && !request.getCurriculumCode().isBlank()) {
            if (curriculum.getCurriculumCode() == null
                    || !curriculum.getCurriculumCode().equals(request.getCurriculumCode())) {
                Curriculum existingByCode = curriculumRepository.findByCurriculumCodeAndIsDeletedFalse(
                        request.getCurriculumCode());
                if (existingByCode != null && !existingByCode.getId().equals(id)) {
                    log.warn(CurriculumConstant.LOG_FAILED_UPDATE_CURRICULUM, request.getCurriculumCode());
                    throw new IllegalStateException("Mã giáo trình đã tồn tại");
                }
            }
        }

        mapUpdateToEntity(request, curriculum);

        // Update semesters if provided (before saving curriculum)
        if (request.getSemesters() != null && !request.getSemesters().isEmpty()) {
            // Load existing semesters from database (not from lazy-loaded collection)
            List<CurriculumSemester> existingSemesters = curriculumSemesterRepository
                    .findByCurriculumIdAndIsDeletedFalse(curriculum.getId());

            // Soft delete existing semesters that are not in the request
            // Check which semesters need to be updated vs created
            for (CurriculumSemesterRequest semesterRequest : request.getSemesters()) {
                // Try to find existing semester by semester number
                CurriculumSemester existingSemester = existingSemesters.stream()
                        .filter(s -> s.getSemesterNumber().equals(semesterRequest.getSemesterNumber()))
                        .findFirst()
                        .orElse(null);

                if (existingSemester != null) {
                    // Update existing semester
                    existingSemester.setSemesterName(semesterRequest.getSemesterName());
                    // Explicitly set dates - if null in request, set to null (don't skip)
                    existingSemester.setStartDate(semesterRequest.getStartDate());
                    existingSemester.setEndDate(semesterRequest.getEndDate());
                    existingSemester.setTotalPeriods(
                            semesterRequest.getTotalPeriods() != null ? semesterRequest.getTotalPeriods() : 0);
                    existingSemester.setDeleted(false);
                    existingSemester.setActive(true);
                    curriculumSemesterRepository.save(existingSemester);
                    log.debug("Updated semester {} for curriculum {}", existingSemester.getId(), curriculum.getId());
                } else {
                    // Create new semester
                    CurriculumSemester newSemester = mapSemesterToEntity(semesterRequest, curriculum);
                    newSemester.setDeleted(false);
                    newSemester.setActive(true);
                    curriculumSemesterRepository.save(newSemester);
                }
            }

            // Soft delete semesters that are not in the request
            List<Integer> requestSemesterNumbers = request.getSemesters().stream()
                    .map(CurriculumSemesterRequest::getSemesterNumber)
                    .collect(Collectors.toList());

            for (CurriculumSemester existingSemester : existingSemesters) {
                if (!requestSemesterNumbers.contains(existingSemester.getSemesterNumber())) {
                    // Check if semester has lessons
                    List<Lesson> lessons = lessonRepository
                            .findByIsDeletedFalseAndCurriculumSemester_IdOrderByLessonOrder(
                                    existingSemester.getId());
                    if (!lessons.isEmpty()) {
                        log.warn("Cannot delete semester {} because it has {} lessons",
                                existingSemester.getId(), lessons.size());
                        // Soft delete instead
                        existingSemester.setDeleted(true);
                        curriculumSemesterRepository.save(existingSemester);
                    } else {
                        // Hard delete if no lessons
                        curriculumSemesterRepository.delete(existingSemester);
                    }
                }
            }
        }

        // Save curriculum (this will persist all changes including semester updates)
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
                    return new ResourceNotFoundException(
                            CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_NOT_FOUND);
                });
    }

    // Mapping methods
    private Curriculum mapToEntity(CurriculumRequest request) {
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(CurriculumConstant.MESSAGE_FAILED_GRADE_NOT_FOUND);
                });

        CurriculumStatus status = CurriculumStatus.DRAFT;
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            try {
                status = CurriculumStatus.valueOf(request.getStatus().toUpperCase());
            } catch (IllegalArgumentException e) {
                log.warn("Invalid curriculum status: {}", request.getStatus());
            }
        }

        return Curriculum.builder()
                .grade(grade)
                .curriculumName(request.getCurriculumName())
                .curriculumCode(request.getCurriculumCode())
                .academicYear(request.getAcademicYear())
                .description(request.getDescription())
                .status(status)
                .createdById(request.getCreatedById())
                .build();
    }

    private CurriculumSemester mapSemesterToEntity(CurriculumSemesterRequest request, Curriculum curriculum) {
        return CurriculumSemester.builder()
                .curriculum(curriculum)
                .semesterNumber(request.getSemesterNumber())
                .semesterName(request.getSemesterName())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .totalPeriods(request.getTotalPeriods())
                .build();
    }

    private CurriculumResponse mapToResponse(Curriculum curriculum) {
        // Load semesters from repository to ensure they are loaded (avoid lazy loading
        // issues)
        List<CurriculumSemesterResponse> semesterResponses = null;
        List<CurriculumSemester> semesters = curriculumSemesterRepository
                .findByCurriculumIdAndIsDeletedFalse(curriculum.getId());
        if (semesters != null && !semesters.isEmpty()) {
            semesterResponses = semesters.stream()
                    .map(this::mapSemesterToResponse)
                    .collect(Collectors.toList());
        }

        // Safely access Grade to avoid lazy loading issues
        Long gradeId = null;
        String gradeName = null;
        try {
            if (curriculum.getGrade() != null) {
                // Try to get ID first (usually works even with lazy loading)
                try {
                    gradeId = curriculum.getGrade().getGradeId();
                } catch (Exception e) {
                    log.warn("Could not get gradeId for curriculum {}: {}", curriculum.getId(), e.getMessage());
                }
                // Then try to get name
                try {
                    gradeName = curriculum.getGrade().getGradeName();
                } catch (org.hibernate.LazyInitializationException e) {
                    log.warn("LazyInitializationException when accessing gradeName for curriculum {}: {}",
                            curriculum.getId(), e.getMessage());
                    // Try to load grade from repository if we have the ID
                    if (gradeId != null) {
                        try {
                            java.util.Optional<Grade> gradeOpt = gradeRepository.findById(gradeId);
                            if (gradeOpt.isPresent()) {
                                gradeName = gradeOpt.get().getGradeName();
                            }
                        } catch (Exception ex) {
                            log.warn("Could not load grade details for curriculum {}: {}",
                                    curriculum.getId(), ex.getMessage());
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Error accessing Grade for curriculum {}: {}", curriculum.getId(), e.getMessage());
        }

        return CurriculumResponse.builder()
                .id(curriculum.getId())
                .gradeId(gradeId)
                .gradeName(gradeName)
                .curriculumName(curriculum.getCurriculumName())
                .curriculumCode(curriculum.getCurriculumCode())
                .academicYear(curriculum.getAcademicYear())
                .description(curriculum.getDescription())
                .status(curriculum.getStatus() != null ? curriculum.getStatus().name() : null)
                .createdById(curriculum.getCreatedById())
                .semesters(semesterResponses)
                .isDeleted(curriculum.isDeleted())
                .isActive(curriculum.isActive())
                .createdAt(curriculum.getCreatedAt())
                .updatedAt(curriculum.getUpdatedAt())
                .build();
    }

    private CurriculumSemesterResponse mapSemesterToResponse(CurriculumSemester semester) {
        // Always load lessons for this semester from repository (never rely on lazy
        // loading)
        List<LessonResponse> lessonResponses = new ArrayList<>();
        if (semester.getId() != null) {
            try {
                List<Lesson> lessons = lessonRepository
                        .findByIsDeletedFalseAndCurriculumSemester_IdOrderByLessonOrder(semester.getId());
                if (lessons != null && !lessons.isEmpty()) {
                    lessonResponses = lessons.stream()
                            .map(this::mapLessonToResponse)
                            .collect(Collectors.toList());
                }
            } catch (Exception e) {
                log.warn("Error loading lessons for semester {}: {}", semester.getId(), e.getMessage());
                // Continue with empty list if there's an error
            }
        }

        return CurriculumSemesterResponse.builder()
                .id(semester.getId())
                .curriculumId(semester.getCurriculum() != null ? semester.getCurriculum().getId() : null)
                .semesterNumber(semester.getSemesterNumber())
                .semesterName(semester.getSemesterName())
                .startDate(semester.getStartDate())
                .endDate(semester.getEndDate())
                .totalPeriods(semester.getTotalPeriods())
                .lessons(lessonResponses) // Always return list (empty if no lessons)
                .isDeleted(semester.isDeleted())
                .isActive(semester.isActive())
                .createdAt(semester.getCreatedAt())
                .updatedAt(semester.getUpdatedAt())
                .build();
    }

    private LessonResponse mapLessonToResponse(Lesson lesson) {
        // Safely access curriculumSemester to avoid lazy loading issues
        Long curriculumSemesterId = null;
        Integer semesterNumber = null;
        String semesterName = null;

        // Try to get semester ID first (this should work even with lazy loading)
        try {
            if (lesson.getCurriculumSemester() != null) {
                curriculumSemesterId = lesson.getCurriculumSemester().getId();
            }
        } catch (org.hibernate.LazyInitializationException e) {
            log.warn("LazyInitializationException when accessing curriculumSemester for lesson {}: {}",
                    lesson.getId(), e.getMessage());
        } catch (Exception e) {
            log.warn("Error accessing curriculumSemester ID for lesson {}: {}", lesson.getId(), e.getMessage());
        }

        // If we have semester ID, try to load semester details from repository
        if (curriculumSemesterId != null) {
            try {
                java.util.Optional<CurriculumSemester> semesterOpt = curriculumSemesterRepository
                        .findById(curriculumSemesterId);
                if (semesterOpt.isPresent()) {
                    CurriculumSemester semester = semesterOpt.get();
                    semesterNumber = semester.getSemesterNumber();
                    semesterName = semester.getSemesterName();
                }
            } catch (Exception e) {
                log.warn("Could not load semester details for lesson {} from repository: {}",
                        lesson.getId(), e.getMessage());
            }
        }

        // Fallback: try to access semester directly if still in session and we don't
        // have the details yet
        if ((semesterNumber == null || semesterName == null) && curriculumSemesterId != null) {
            try {
                if (lesson.getCurriculumSemester() != null) {
                    if (semesterNumber == null) {
                        semesterNumber = lesson.getCurriculumSemester().getSemesterNumber();
                    }
                    if (semesterName == null) {
                        semesterName = lesson.getCurriculumSemester().getSemesterName();
                    }
                }
            } catch (Exception e) {
                // Ignore - we already have semesterId which is the most important
                log.debug("Could not access semester details directly for lesson {}: {}",
                        lesson.getId(), e.getMessage());
            }
        }

        return LessonResponse.builder()
                .id(lesson.getId())
                .gradeId(lesson.getGrade() != null ? lesson.getGrade().getGradeId() : null)
                .curriculumSemesterId(curriculumSemesterId)
                .semesterNumber(semesterNumber)
                .semesterName(semesterName)
                .lessonName(lesson.getLessonName())
                .lessonOrder(lesson.getLessonOrder())
                .periodsAllocated(lesson.getPeriodsAllocated())
                .description(lesson.getDescription())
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

        curriculum.setCurriculumName(request.getCurriculumName());
        curriculum.setCurriculumCode(request.getCurriculumCode());
        curriculum.setAcademicYear(request.getAcademicYear());

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            try {
                CurriculumStatus status = CurriculumStatus.valueOf(request.getStatus().toUpperCase());
                curriculum.setStatus(status);
            } catch (IllegalArgumentException e) {
                log.warn("Invalid curriculum status: {}", request.getStatus());
            }
        }

        if (request.getCreatedById() != null) {
            curriculum.setCreatedById(request.getCreatedById());
        }

        if (request.getDescription() != null) {
            curriculum.setDescription(request.getDescription());
        }
    }
}
