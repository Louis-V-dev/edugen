package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.AuthConstant;
import fpt.edugen_be.constant.GeminiConstant;
import fpt.edugen_be.dto.request.GenerateRequest;
import fpt.edugen_be.service.GeminiService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@Tag(name = GeminiConstant.SWAGGER_TAG_NAME, description = GeminiConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(GeminiConstant.API_BASE_PATH)
@AllArgsConstructor
public class GeminiController {

    private final GeminiService geminiService;

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<String>> generateQuestions(
            @RequestBody GenerateRequest generateRequest) {
        geminiService.generateAndSaveQuestion(generateRequest);
        String message = String.format("Đã gửi yêu cầu tạo %d câu hỏi thành công!", generateRequest.getCount());
        return ResponseEntity.ok(ApiResponse.success(message));
    }
}
