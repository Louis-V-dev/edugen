package fpt.edugen_be.dto.request;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatrixImportRequest {
    private Boolean createMissingEntities; // Default: true (Option B behavior)
}

