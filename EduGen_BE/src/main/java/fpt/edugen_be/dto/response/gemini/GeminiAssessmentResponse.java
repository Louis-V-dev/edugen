package fpt.edugen_be.dto.response.gemini;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeminiAssessmentResponse {
    @JsonProperty("type")
    private String type; // ORAL, FIFTEEN_MINUTE, PERIOD, MIDTERM, FINAL, FORMATIVE, SUMMATIVE
    
    @JsonProperty("questions")
    private List<String> questions;
    
    @JsonProperty("criteria")
    private List<String> criteria;
    
    @JsonProperty("points")
    private Integer points;
}

