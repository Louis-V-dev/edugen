package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.GradeRequest;
import fpt.edugen_be.dto.response.GradeResponse;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.service.GradeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class GradeServiceImpl implements GradeService {

    private final GradeRepository gradeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<GradeResponse> findAll() {
        return gradeRepository.findAll().stream()
                .filter(grade -> !grade.getIsDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public GradeResponse findById(Long id) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + id));
        return toResponse(grade);
    }

    @Override
    public GradeResponse create(GradeRequest request) {
        Grade grade = toEntity(request);
        Grade savedGrade = gradeRepository.save(grade);
        return toResponse(savedGrade);
    }

    @Override
    public GradeResponse update(Long id, GradeRequest request) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + id));
        updateEntity(request, grade);
        Grade updatedGrade = gradeRepository.save(grade);
        return toResponse(updatedGrade);
    }

    @Override
    public void delete(Long id) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + id));
        grade.setIsDeleted(true);
        gradeRepository.save(grade);
    }

    @Override
    public GradeResponse restore(Long id) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + id));
        if (!grade.getIsDeleted()) {
            throw new RuntimeException("Grade is not deleted");
        }
        grade.setIsDeleted(false);
        Grade restoredGrade = gradeRepository.save(grade);
        return toResponse(restoredGrade);
    }

    // Mapping methods
    private Grade toEntity(GradeRequest request) {
        return Grade.builder()
                .name(request.getName())
                .displayOrder(request.getDisplayOrder())
                .build();
    }

    private GradeResponse toResponse(Grade grade) {
        return GradeResponse.builder()
                .id(grade.getId())
                .name(grade.getName())
                .displayOrder(grade.getDisplayOrder())
                .build();
    }

    private void updateEntity(GradeRequest request, Grade grade) {
        grade.setName(request.getName());
        grade.setDisplayOrder(request.getDisplayOrder());
    }
}
