package fpt.edugen_be.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LessonPlanActivityResponse {

    private String uid;
    private String title;
    private String description;
    private Integer duration;
    private String type;
    private Integer order;
}
