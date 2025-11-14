package fpt.edugen_be.dto.response.gemini;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeminiQuestionResponse {
    
    @JsonProperty("questionText")
    private String questionText;
    
    @JsonProperty("explanationText")
    private String explanationText;
    
    @JsonProperty("options")
    private List<GeminiOptionResponse> options;
}

