package fpt.edugen_be.dto.request;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamImportRequest {
    private Long matrixId; // Optional: if provided, link to existing matrix
    private Long gradeId; // Optional: if provided, use this grade
    private Boolean createMissingEntities; // Default: true (Option B behavior)
}

