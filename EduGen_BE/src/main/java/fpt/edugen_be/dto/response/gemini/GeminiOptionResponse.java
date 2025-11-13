package fpt.edugen_be.dto.response.gemini;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeminiOptionResponse {
    
    @JsonProperty("text")
    private String text;
    
    @JsonProperty("isCorrect")
    private Boolean isCorrect;
}

