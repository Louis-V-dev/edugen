package fpt.edugen_be.config;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.web.client.RestTemplate;
import java.util.List;
import java.util.Map;

@Slf4j
@Getter
@Configuration
public class GeminiConfig {

    @Value("${gemini.api-key:${GEMINI_API_KEY:}}")
    private String apiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String model;

    @Value("${gemini.temperature:0.7}")
    private double temperature;

    @Value("${gemini.max-output-tokens:1024}")
    private int maxOutputTokens;

    @Value("${gemini.top-p:0.95}")
    private double topP;

    @Value("${gemini.retry-attempts:3}")
    private int retryAttempts;

    @Value("${gemini.retry-delay-ms:2000}")
    private long retryDelayMs;

    private static final String URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";

    @Value("${gemini.retry-multiplier:2.0}")
    private double retryMultiplier;

    @Bean
    public RestTemplate geminiRestTemplate() {
        return new RestTemplate();
    }

    @Bean
    public ObjectMapper geminiObjectMapper() {
        return new ObjectMapper();
    }



    @Retryable(
            value = RuntimeException.class,
            maxAttemptsExpression = "#{@geminiConfig.retryAttempts}",
            backoff = @Backoff(
                    delayExpression = "#{@geminiConfig.retryDelayMs}",
                    multiplierExpression = "#{@geminiConfig.retryMultiplier}"
            )
    )
    public String generateContent(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Gemini API key is not configured. Please set 'gemini.api-key'.");
        }

        String url = String.format(URL_TEMPLATE, model, apiKey);

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of(
                        "temperature", temperature,
                        "maxOutputTokens", maxOutputTokens,
                        "topP", topP
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        try {
            ResponseEntity<String> response = geminiRestTemplate().postForEntity(url, new HttpEntity<>(body, headers), String.class);
            return parseResponse(response.getBody());
        } catch (Exception e) {
            log.error("Gemini API call failed", e);
            throw new RuntimeException("Failed to call Gemini: " + e.getMessage());
        }
    }

    public void listAvailableModels() {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Gemini API key is not configured. Please set 'gemini.api-key' before listing models.");
        }
        String url = "https://generativelanguage.googleapis.com/v1beta/models?key=" + apiKey;
        ResponseEntity<String> res = geminiRestTemplate().getForEntity(url, String.class);
        log.info("Available Gemini models: {}", res.getBody());
    }

    private String parseResponse(String json) throws Exception {
        JsonNode root = geminiObjectMapper().readTree(json);

        // Kiểm tra từng cấp, tránh NPE
        JsonNode candidates = root.path("candidates");
        if (candidates.isMissingNode() || candidates.isEmpty()) {
            log.warn("No candidates in response: {}", json);
            throw new RuntimeException("No candidates in Gemini response");
        }

        JsonNode firstCandidate = candidates.get(0);
        JsonNode content = firstCandidate.path("content");
        if (content.isMissingNode()) {
            throw new RuntimeException("No content in first candidate");
        }

        JsonNode parts = content.path("parts");
        if (parts.isMissingNode() || parts.isEmpty()) {
            throw new RuntimeException("No parts in content");
        }

        JsonNode firstPart = parts.get(0);
        JsonNode textNode = firstPart.path("text");
        if (textNode.isMissingNode() || textNode.asText().isBlank()) {
            throw new RuntimeException("No text in first part: " + json);
        }

        return textNode.asText();
    }





}
