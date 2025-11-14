package fpt.edugen_be.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamImportResponse {
    private Long examId;
    private String examName;
    private Integer questionsImported;
    private Integer entitiesCreated; // Count of new entities created (Grade, Level, Topic, etc.)
    private String message;
}

