package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.CurriculumConstant;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.constant.LessonConstant;
import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;
import fpt.edugen_be.entity.CurriculumSemester;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.CurriculumSemesterRepository;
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
    private final CurriculumSemesterRepository curriculumSemesterRepository;

    @Override
    public List<LessonResponse> getAll(Long gradeId) {
        if (gradeId != null) {
            return lessonRepository.findByIsDeletedFalseAndGrade_GradeIdOrderByLessonOrder(gradeId).stream()
                    .map(this::toResponse)
                    .toList();
        }

        return lessonRepository.findByIsDeletedFalse().stream()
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
        log.info(LessonConstant.LOG_INFO_CREATING_LESSON, request.getLessonName());

        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });

        CurriculumSemester curriculumSemester = curriculumSemesterRepository.findByIdAndIsDeletedFalse(
                request.getCurriculumSemesterId())
                .orElseThrow(() -> {
                    log.warn(CurriculumConstant.LOG_FAILED_CURRICULUM_NOT_FOUND, request.getCurriculumSemesterId());
                    return new ResourceNotFoundException("Không tìm thấy học kỳ của giáo trình");
                });

        // Verify curriculum semester belongs to the grade
        if (curriculumSemester.getCurriculum() != null && 
            curriculumSemester.getCurriculum().getGrade() != null &&
            !curriculumSemester.getCurriculum().getGrade().getGradeId().equals(request.getGradeId())) {
            log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, "CurriculumSemester does not belong to the specified grade");
            throw new IllegalArgumentException("Học kỳ không thuộc khối lớp được chỉ định");
        }

        Lesson lesson = Lesson.builder()
                .lessonName(request.getLessonName())
                .lessonOrder(request.getLessonOrder())
                .periodsAllocated(request.getPeriodsAllocated())
                .description(request.getDescription())
                .grade(grade)
                .curriculumSemester(curriculumSemester)
                .build();
        lesson.setDeleted(false);
        lesson.setActive(true);

        Lesson savedLesson = lessonRepository.save(lesson);
        log.info(LessonConstant.LOG_SUCCESS_CREATE_LESSON, savedLesson.getId());
    }

    @Override
    public void update(Long id, LessonRequest request) {
        log.info(LessonConstant.LOG_INFO_UPDATING_LESSON, id);

        Lesson lesson = getLessonEntityById(id);

        // Update grade if provided and different
        if (request.getGradeId() != null && 
            (lesson.getGrade() == null || !lesson.getGrade().getGradeId().equals(request.getGradeId()))) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> {
                        log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                        return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                    });
            lesson.setGrade(grade);
        }

        // Update curriculum semester if provided and different
        if (request.getCurriculumSemesterId() != null && 
            (lesson.getCurriculumSemester() == null || !lesson.getCurriculumSemester().getId().equals(request.getCurriculumSemesterId()))) {
            CurriculumSemester curriculumSemester = curriculumSemesterRepository.findByIdAndIsDeletedFalse(
                    request.getCurriculumSemesterId())
                    .orElseThrow(() -> {
                        log.warn(CurriculumConstant.LOG_FAILED_CURRICULUM_NOT_FOUND, request.getCurriculumSemesterId());
                        return new ResourceNotFoundException("Không tìm thấy học kỳ của giáo trình");
                    });

            // Verify curriculum semester belongs to the grade
            Long gradeId = request.getGradeId() != null ? request.getGradeId() : lesson.getGrade().getGradeId();
            if (curriculumSemester.getCurriculum() != null && 
                curriculumSemester.getCurriculum().getGrade() != null &&
                !curriculumSemester.getCurriculum().getGrade().getGradeId().equals(gradeId)) {
                log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, "CurriculumSemester does not belong to the specified grade");
                throw new IllegalArgumentException("Học kỳ không thuộc khối lớp được chỉ định");
            }
            lesson.setCurriculumSemester(curriculumSemester);
        }

        // Always update these fields
        lesson.setLessonName(request.getLessonName());
        if (request.getLessonOrder() != null) {
            lesson.setLessonOrder(request.getLessonOrder());
        }
        if (request.getPeriodsAllocated() != null) {
            lesson.setPeriodsAllocated(request.getPeriodsAllocated());
        }
        lesson.setDescription(request.getDescription());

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

        // For restore, we need to find even deleted lessons
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonConstant.MESSAGE_FAILED_LESSON_NOT_FOUND);
                });
        
        if (!lesson.isDeleted()) {
            log.warn(LessonConstant.LOG_FAILED_RESTORE_LESSON, id);
            throw new IllegalStateException(LessonConstant.MESSAGE_FAILED_RESTORE_LESSON);
        }
        lesson.setDeleted(false);
        lessonRepository.save(lesson);

        log.info(LessonConstant.LOG_SUCCESS_RESTORE_LESSON, id);
    }

    private Lesson getLessonEntityById(Long id) {
        return lessonRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> {
                    log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonConstant.MESSAGE_FAILED_LESSON_NOT_FOUND);
                });
    }

    private LessonResponse toResponse(Lesson lesson) {
        return LessonResponse.builder()
                .id(lesson.getId())
                .gradeId(lesson.getGrade() != null ? lesson.getGrade().getGradeId() : null)
                .curriculumSemesterId(lesson.getCurriculumSemester() != null ? lesson.getCurriculumSemester().getId() : null)
                .semesterNumber(lesson.getCurriculumSemester() != null ? lesson.getCurriculumSemester().getSemesterNumber() : null)
                .semesterName(lesson.getCurriculumSemester() != null ? lesson.getCurriculumSemester().getSemesterName() : null)
                .lessonName(lesson.getLessonName())
                .lessonOrder(lesson.getLessonOrder())
                .periodsAllocated(lesson.getPeriodsAllocated())
                .description(lesson.getDescription())
                .build();
    }
}
