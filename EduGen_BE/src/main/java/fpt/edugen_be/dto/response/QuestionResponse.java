package fpt.edugen_be.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.enums.QuestionStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class QuestionResponse implements Serializable {

    Long questionId;

    QuestionTypeEnums questionType;

    String questionText;

    String explanationText;

    String imgUrl;

    LevelResponse level; // Level entity response thay vì enum

    Long gradeId;

    String gradeName;

    Long lessonId;

    String lessonName;

    Long topicId;

    String topicName;

    Long skillId; // ID của Skill (lấy từ Passage nếu có, hoặc từ QuestionCategory nếu có)

    String skillName; // Tên của Skill

    Long passageId; // ID của Passage (nếu câu hỏi thuộc bài đọc)

    String passageTitle; // Tiêu đề của Passage

    String passageContent; // Nội dung của Passage

    Boolean isDeleted;

    Boolean isActive;

    QuestionStatus status; // Trạng thái duyệt: PENDING_APPROVAL, APPROVED, REJECTED

    LocalDateTime createdAt;

    LocalDateTime updatedAt;

    List<OptionResponse> options;
}
