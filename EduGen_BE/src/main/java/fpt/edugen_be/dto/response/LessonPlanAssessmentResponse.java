package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LessonPlanAssessmentResponse {

    private String type;
    private List<String> questions;
    private List<String> criteria;
    private Integer points;
}
