package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.constant.LessonConstant;
import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.service.LessonService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class LessonServiceImpl implements LessonService {

    private final LessonRepository lessonRepository;
    private final GradeRepository gradeRepository;

    @Override
    public List<LessonResponse> getAll(Long gradeId) {
        if (gradeId != null) {
            return lessonRepository.findByIsDeletedFalseAndGradeIdOrderByLessonNo(gradeId).stream()
                    .map(this::toResponse)
                    .toList();
        }
        
        return lessonRepository.findAll().stream()
                .filter(lesson -> !lesson.getIsDeleted())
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
        
        Lesson lesson = Lesson.builder()
                .name(request.getName())
                .lessonNo(request.getLessonNo())
                .build();
        
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });
        lesson.setGrade(grade);
        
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
        
        lesson.setName(request.getName());
        lesson.setLessonNo(request.getLessonNo());
        
        lessonRepository.save(lesson);
        log.info(LessonConstant.LOG_SUCCESS_UPDATE_LESSON, id);
    }

    @Override
    public void delete(Long id) {
        log.info(LessonConstant.LOG_INFO_DELETING_LESSON, id);
        
        Lesson lesson = getLessonEntityById(id);
        lesson.setIsDeleted(true);
        lessonRepository.save(lesson);
        
        log.info(LessonConstant.LOG_SUCCESS_DELETE_LESSON, id);
    }

    @Override
    public void restore(Long id) {
        log.info(LessonConstant.LOG_INFO_RESTORING_LESSON, id);
        
        Lesson lesson = getLessonEntityById(id);
        if (!lesson.getIsDeleted()) {
            log.warn(LessonConstant.LOG_FAILED_RESTORE_LESSON, id);
            throw new IllegalStateException(LessonConstant.MESSAGE_FAILED_INVALID_LESSON_NOT_DELETED);
        }
        lesson.setIsDeleted(false);
        lessonRepository.save(lesson);
        
        log.info(LessonConstant.LOG_SUCCESS_RESTORE_LESSON, id);
    }


    private Lesson getLessonEntityById(Long id) {
        return lessonRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LessonConstant.LOG_FAILED_LESSON_NOT_FOUND, id);
                    return new ResourceNotFoundException(LessonConstant.MESSAGE_FAILED_INVALID_LESSON_NOT_FOUND);
                });
    }

    private LessonResponse toResponse(Lesson lesson) {
        return LessonResponse.builder()
                .id(lesson.getId())
                .gradeId(lesson.getGrade() != null ? lesson.getGrade().getId() : null)
                .name(lesson.getName())
                .lessonNo(lesson.getLessonNo())
                .build();
    }
}
