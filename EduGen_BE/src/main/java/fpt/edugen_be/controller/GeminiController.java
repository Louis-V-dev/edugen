package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.GeminiConstant;
import fpt.edugen_be.dto.request.GenerateLessonPlanRequest;
import fpt.edugen_be.dto.request.GenerateRequest;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import fpt.edugen_be.service.GeminiService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@Tag(name = GeminiConstant.SWAGGER_TAG_NAME, description = GeminiConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(GeminiConstant.API_BASE_PATH)
@AllArgsConstructor
public class GeminiController {

    private final GeminiService geminiService;
    private final ChatClient.Builder chatClientBuilder;

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<String>> generateQuestions(
            @RequestBody GenerateRequest generateRequest) {
        geminiService.generateAndSaveQuestion(generateRequest);
        String message = String.format(GeminiConstant.MESSAGE_SUCCESS_GENERATE_QUESTIONS, generateRequest.getCount());
        return ResponseEntity.ok(ApiResponse.success(message));
    }

    @PostMapping("/lesson-plan/generate")
    public ResponseEntity<ApiResponse<LessonPlanResponse>> generateLessonPlan(
            @RequestBody GenerateLessonPlanRequest generateRequest) {
        LessonPlanResponse response = geminiService.generateAndSaveLessonPlan(generateRequest);
        return ResponseEntity.ok(ApiResponse.success(GeminiConstant.MESSAGE_SUCCESS_GENERATE_LESSON_PLAN, response));
    }

}
