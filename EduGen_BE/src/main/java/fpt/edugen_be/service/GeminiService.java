package fpt.edugen_be.service;
import fpt.edugen_be.dto.request.GenerateRequest;
import fpt.edugen_be.dto.request.GenerateLessonPlanRequest;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.response.LessonPlanResponse;


public interface GeminiService {
    void generateAndSaveQuestion(GenerateRequest request);

    CreationQuestionRequest parseAndBuildRequest(String json, Long levelId);

    LessonPlanResponse generateAndSaveLessonPlan(GenerateLessonPlanRequest request);
}
