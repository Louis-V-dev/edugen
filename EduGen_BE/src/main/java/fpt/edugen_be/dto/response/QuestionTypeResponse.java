package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionTypeResponse {
    private Long id;
    private String name;
    private String displayName;
    private String description;
    private Integer displayOrder;
    private Boolean isDeleted;
    private Boolean isActive;
}

