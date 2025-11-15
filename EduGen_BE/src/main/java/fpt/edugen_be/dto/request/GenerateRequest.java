package fpt.edugen_be.dto.request;

import fpt.edugen_be.enums.QuestionTypeEnums;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GenerateRequest {
    private Long gradeId;
    private Long lessonId;
    private String difficulty; // Deprecated - sử dụng levelId thay thế
    private Long skillId; // ID của Skill - Kỹ năng (bắt buộc)
    private Long levelId; // ID của Level - Mức độ (bắt buộc)
    private int count;
    private QuestionTypeEnums questionType;
    private Long passageId; // ID của Passage - chỉ dùng khi tạo câu hỏi cho bài đọc
    private String customPrompt; // Custom prompt cho AI - chỉ dùng khi tạo câu hỏi cho bài đọc
}
