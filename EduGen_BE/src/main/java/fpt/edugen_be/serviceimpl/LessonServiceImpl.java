package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.LessonRequest;
import fpt.edugen_be.dto.response.LessonResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.service.LessonService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class LessonServiceImpl implements LessonService {

    private final LessonRepository lessonRepository;
    private final GradeRepository gradeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<LessonResponse> findAll() {
        return lessonRepository.findAll().stream()
                .filter(lesson -> !lesson.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public LessonResponse findById(Long id) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + id));
        return toResponse(lesson);
    }

    @Override
    public LessonResponse create(LessonRequest request) {
        Lesson lesson = toEntity(request);
        Lesson savedLesson = lessonRepository.save(lesson);
        return toResponse(savedLesson);
    }

    @Override
    public LessonResponse update(Long id, LessonRequest request) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + id));
        updateEntity(request, lesson);
        Lesson updatedLesson = lessonRepository.save(lesson);
        return toResponse(updatedLesson);
    }

    @Override
    public void delete(Long id) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + id));
        lesson.setIsDeleted(true);
        lessonRepository.save(lesson);
    }

    @Override
    public LessonResponse restore(Long id) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lesson not found with id: " + id));
        if (!lesson.getIsDeleted()) {
            throw new RuntimeException("Lesson is not deleted");
        }
        lesson.setIsDeleted(false);
        Lesson restoredLesson = lessonRepository.save(lesson);
        return toResponse(restoredLesson);
    }

    // Mapping methods
    private Lesson toEntity(LessonRequest request) {
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + request.getGradeId()));

        return Lesson.builder()
                .grade(grade)
                .name(request.getName())
                .lessonNo(request.getLessonNo())
                .build();
    }

    private LessonResponse toResponse(Lesson lesson) {
        return LessonResponse.builder()
                .id(lesson.getId())
                .gradeId(lesson.getGrade() != null ? lesson.getGrade().getId() : null)
                .name(lesson.getName())
                .lessonNo(lesson.getLessonNo())
                .build();
    }

    private void updateEntity(LessonRequest request, Lesson lesson) {
        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> new RuntimeException("Grade not found with id: " + request.getGradeId()));
            lesson.setGrade(grade);
        }
        lesson.setName(request.getName());
        lesson.setLessonNo(request.getLessonNo());
    }
}
