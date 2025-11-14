package fpt.edugen_be.dto.response.gemini;

import com.fasterxml.jackson.annotation.JsonProperty;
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
public class GeminiActivityResponse {
    @JsonProperty("uid")
    private String uid;
    
    @JsonProperty("title")
    private String title;
    
    @JsonProperty("description")
    private String description;
    
    @JsonProperty("duration")
    private Integer duration;
    
    @JsonProperty("type")
    private String type; // INTRODUCTION, MAIN_ACTIVITY, PRACTICE, ASSESSMENT, CONCLUSION
    
    @JsonProperty("order")
    private Integer order;
}

