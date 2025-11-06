package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.CurriculumConstant;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.constant.LessonConstant;
import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;
import fpt.edugen_be.entity.Curriculum;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.CurriculumRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.service.LessonService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class LessonServiceImpl implements LessonService {

    private final LessonRepository lessonRepository;
    private final GradeRepository gradeRepository;
    private final CurriculumRepository curriculumRepository;

    @Override
    public List<LessonResponse> getAll(Long gradeId) {
        if (gradeId != null) {
            return lessonRepository.findByIsDeletedFalseAndGrade_GradeIdOrderByLessonNo(gradeId).stream()
                    .map(this::toResponse)
                    .toList();
        }

        return lessonRepository.findAll().stream()
                .filter(lesson -> !lesson.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public LessonResponse getById(Long id) {
        log.info(LessonConstant.LOG_INFO_SHOWING_LESSON, id);
        Lesson lesson = getLessonEntityById(id);
        return toResponse(lesson);
    }

    @Override
    public void create(LessonRequest request) {
        log.info(LessonConstant.LOG_INFO_CREATING_LESSON, request.getName());

        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });

        Curriculum curriculum = curriculumRepository.findByIdAndIsDeletedFalse(request.getCurriculumId())
                .orElseThrow(() -> {
                    log.warn(CurriculumConstant.LOG_FAILED_CURRICULUM_NOT_FOUND, request.getCurriculumId());
                    return new ResourceNotFoundException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_NOT_FOUND);
                });

        // Verify curriculum belongs to the grade
        if (!curriculum.getGrade().getGradeId().equals(request.getGradeId())) {
            log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, "Curriculum does not belong to the specified grade");
            throw new IllegalArgumentException("Giáo trình không thuộc khối lớp được chỉ định");
        }

        Lesson lesson = Lesson.builder()
                .name(request.getName())
                .lessonNo(request.getLessonNo())
                .grade(grade)
                .curriculum(curriculum)
                .build();

        Lesson savedLesson = lessonRepository.save(lesson);
        log.info(LessonConstant.LOG_SUCCESS_CREATE_LESSON, savedLesson.getId());
    }

    @Override
    public void update(Long id, LessonRequest request) {
        log.info(LessonConstant.LOG_INFO_UPDATING_LESSON, id);

        Lesson lesson = getLessonEntityById(id);

        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> {
                        log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                        return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                    });
            lesson.setGrade(grade);
        }

        if (request.getCurriculumId() != null) {
            Curriculum curriculum = curriculumRepository.findByIdAndIsDeletedFalse(request.getCurriculumId())
                    .orElseThrow(() -> {
                        log.warn(CurriculumConstant.LOG_FAILED_CURRICULUM_NOT_FOUND, request.getCurriculumId());
                        return new ResourceNotFoundException(CurriculumConstant.MESSAGE_FAILED_INVALID_CURRICULUM_NOT_FOUND);
                    });

            // Verify curriculum belongs to the grade
            Long gradeId = request.getGradeId() != null ? request.getGradeId() : lesson.getGrade().getGradeId();
            if (!curriculum.getGrade().getGradeId().equals(gradeId)) {
                log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, "Curriculum does not belong to the specified grade");
                throw new IllegalArgumentException("Giáo trình không thuộc khối lớp được chỉ định");
            }
            lesson.setCurriculum(curriculum);
        }

        lesson.setName(request.getName());
        lesson.setLessonNo(request.getLessonNo());

        lessonRepository.save(lesson);
        log.info(LessonConstant.LOG_SUCCESS_UPDATE_LESSON, id);
    }

    @Override
    public void delete(Long id) {
        log.info(LessonConstant.LOG_INFO_DELETING_LESSON, id);

        Lesson lesson = getLessonEntityById(id);
        lesson.setDeleted(true);
        lessonRepository.save(lesson);

        log.info(LessonConstant.LOG_SUCCESS_DELETE_LESSON, id);
    }

    @Override
    public void restore(Long id) {
        log.info(LessonConstant.LOG_INFO_RESTORING_LESSON, id);

        Lesson lesson = getLessonEntityById(id);
        if (!lesson.isDeleted()) {
            log.warn(LessonConstant.LOG_FAILED_RESTORE_LESSON, id);
            throw new IllegalStateException(LessonConstant.MESSAGE_FAILED_RESTORE_LESSON);
        }
        lesson.setDeleted(false);
        lessonRepository.save(lesson);

        log.info(LessonConstant.LOG_SUCCESS_RESTORE_LESSON, id);
    }

    private Lesson getLessonEntityById(Long id) {
        return lessonRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonConstant.MESSAGE_FAILED_LESSON_NOT_FOUND);
                });
    }

    private LessonResponse toResponse(Lesson lesson) {
        return LessonResponse.builder()
                .id(lesson.getId())
                .gradeId(lesson.getGrade() != null ? lesson.getGrade().getGradeId() : null)
                .curriculumId(lesson.getCurriculum() != null ? lesson.getCurriculum().getId() : null)
                .curriculumName(lesson.getCurriculum() != null ? lesson.getCurriculum().getName() : null)
                .name(lesson.getName())
                .lessonNo(lesson.getLessonNo())
                .build();
    }
}
