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
public class GeminiLessonPlanResponse {
    @JsonProperty("title")
    private String title;
    
    @JsonProperty("subject")
    private String subject;
    
    @JsonProperty("duration")
    private Integer duration;
    
    @JsonProperty("students")
    private Integer students;
    
    @JsonProperty("objectives")
    private List<String> objectives;
    
    @JsonProperty("materials")
    private List<String> materials;
    
    @JsonProperty("activities")
    private List<GeminiActivityResponse> activities;
    
    @JsonProperty("assessment")
    private GeminiAssessmentResponse assessment;
}

