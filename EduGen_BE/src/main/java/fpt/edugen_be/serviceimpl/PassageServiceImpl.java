package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.passage.PassageRequest;
import fpt.edugen_be.dto.response.PassageResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Lesson;
import fpt.edugen_be.entity.Passage;
import fpt.edugen_be.exception.EntityValidationException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.repository.PassageRepository;
import fpt.edugen_be.service.PassageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PassageServiceImpl implements PassageService {

    private final PassageRepository passageRepository;
    private final LessonRepository lessonRepository;
    private final GradeRepository gradeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<PassageResponse> getAll() {
        List<Passage> passages = passageRepository.findByIsDeletedFalse();
        return passages.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PassageResponse getById(Long id) {
        Passage passage = getPassageEntity(id);
        return toResponse(passage);
    }

    @Override
    @Transactional
    public PassageResponse create(PassageRequest request) {
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> new EntityValidationException("Không tìm thấy khối lớp với ID: " + request.getGradeId()));

        Lesson lesson = lessonRepository.findById(request.getLessonId())
                .orElseThrow(() -> new EntityValidationException("Không tìm thấy bài học với ID: " + request.getLessonId()));

        // Validate that lesson belongs to the selected grade
        if (!lesson.getGrade().getGradeId().equals(grade.getGradeId())) {
            throw new EntityValidationException("Bài học không thuộc về khối lớp đã chọn");
        }

        Passage passage = Passage.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .grade(grade)
                .lesson(lesson)
                .build();
        passage.setDeleted(false);
        passage.setActive(true);

        Passage saved = passageRepository.save(passage);
        log.info("Created new passage with id {}", saved.getId());
        return toResponse(saved);
    }

    @Override
    @Transactional
    public PassageResponse update(Long id, PassageRequest request) {
        Passage passage = getPassageEntity(id);

        if (request.getTitle() != null) {
            passage.setTitle(request.getTitle());
        }

        if (request.getContent() != null) {
            passage.setContent(request.getContent());
        }

        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> new EntityValidationException("Không tìm thấy khối lớp với ID: " + request.getGradeId()));
            passage.setGrade(grade);
        }

        if (request.getLessonId() != null) {
            Lesson lesson = lessonRepository.findById(request.getLessonId())
                    .orElseThrow(() -> new EntityValidationException("Không tìm thấy bài học với ID: " + request.getLessonId()));
            
            // Validate that lesson belongs to the selected grade (if grade is also being updated)
            if (request.getGradeId() != null) {
                if (!lesson.getGrade().getGradeId().equals(request.getGradeId())) {
                    throw new EntityValidationException("Bài học không thuộc về khối lớp đã chọn");
                }
            } else if (passage.getGrade() != null) {
                // If grade is not being updated, validate lesson belongs to current grade
                if (!lesson.getGrade().getGradeId().equals(passage.getGrade().getGradeId())) {
                    throw new EntityValidationException("Bài học không thuộc về khối lớp của bài đọc");
                }
            }
            
            passage.setLesson(lesson);
        }

        Passage saved = passageRepository.save(passage);
        log.info("Updated passage {}", id);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Passage passage = getPassageEntity(id);
        passage.setDeleted(true);
        passageRepository.save(passage);
        log.info("Soft deleted passage {}", id);
    }

    @Override
    @Transactional
    public PassageResponse restore(Long id) {
        Passage passage = passageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đoạn văn với ID: " + id));
        passage.setDeleted(false);
        Passage saved = passageRepository.save(passage);
        log.info("Restored passage {}", id);
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Passage getPassageEntity(Long id) {
        if (id == null) {
            return null;
        }
        return passageRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new EntityValidationException("Không tìm thấy đoạn văn với ID: " + id));
    }

    private PassageResponse toResponse(Passage passage) {
        return PassageResponse.builder()
                .id(passage.getId())
                .title(passage.getTitle())
                .content(passage.getContent())
                .gradeId(passage.getGrade() != null ? passage.getGrade().getGradeId() : null)
                .gradeName(passage.getGrade() != null ? passage.getGrade().getGradeName() : null)
                .lessonId(passage.getLesson() != null ? passage.getLesson().getId() : null)
                .lessonName(passage.getLesson() != null ? passage.getLesson().getLessonName() : null)
                .build();
    }
}

