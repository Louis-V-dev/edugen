package fpt.edugen_be.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GeneratePassageRequest {
    private Long gradeId;
    private Long lessonId;
    private Long skillId;
    private String topic; // Chủ đề hoặc mô tả bài đọc
    private String customPrompt; // Custom prompt cho AI (tùy chọn)
}


