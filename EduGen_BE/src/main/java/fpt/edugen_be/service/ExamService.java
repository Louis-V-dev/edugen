package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.ExamRequest;
import fpt.edugen_be.dto.response.ExamResponse;

import java.util.List;

public interface ExamService {
    List<ExamResponse> findAll();
    ExamResponse findById(Long id);
    ExamResponse create(ExamRequest request);
    ExamResponse update(Long id, ExamRequest request);
    void delete(Long id);
    ExamResponse restore(Long id);
    List<ExamResponse> findByMatrixId(Long matrixId);

    /**
     * Create an exam by assembling questions from matrix details.
     * Distributes points evenly across all questions.
     */
    ExamResponse createFromMatrix(ExamRequest request);

    /**
     * Sync exam-classroom mappings for all exams that don't have specific classroom selected.
     * This method can be called when new classrooms are created or when classroom grade is updated.
     */
    void syncExamClassroomMappings();

    /**
     * Sync exam-classroom mapping for a specific grade.
     * Called when a classroom is created or updated with a specific grade.
     */
    void syncExamClassroomMappingsForGrade(Long gradeId);

    /**
     * Verify exam password.
     * @param examId Exam ID
     * @param password Plain text password to verify
     * @return true if password is correct, false otherwise
     */
    boolean verifyPassword(Long examId, String password);
}

