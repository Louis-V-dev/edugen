package fpt.edugen_be.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixImportResponse {
    private Long matrixId;
    private String matrixName;
    private Integer detailsImported;
    private Integer entitiesCreated; // Count of new entities created
    private String message;
}

