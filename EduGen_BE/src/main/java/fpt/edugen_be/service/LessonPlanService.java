package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.LessonPlanRequest;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import fpt.edugen_be.dto.response.PaginatedResponse;

public interface LessonPlanService {

    PaginatedResponse<LessonPlanResponse> search(int page, int limit, String grade, String status);

    LessonPlanResponse getById(Long id);

    LessonPlanResponse create(LessonPlanRequest request);

    LessonPlanResponse update(Long id, LessonPlanRequest request);

    void delete(Long id);

    LessonPlanResponse restore(Long id);

    long getTotalLessonPlans();

    double getCompletionRate(long totalLessonPlans);

    byte[] exportToPdf(Long id);
}
