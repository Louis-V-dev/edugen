package fpt.edugen_be.serviceimpl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import fpt.edugen_be.config.GeminiConfig;
import fpt.edugen_be.constant.GeminiConstant;
import fpt.edugen_be.dto.request.GenerateRequest;
import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.service.GeminiService;
import fpt.edugen_be.service.LevelService;
import fpt.edugen_be.service.QuestionService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class GeminiServiceImpl implements GeminiService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final GeminiConfig geminiConfig;
    private final QuestionService questionService;
    private final LevelService levelService;

    @Override
    public void generateAndSaveQuestion(GenerateRequest generateRequest) {
        Level level = levelService.findLevelByName(generateRequest.getDifficulty());

        if (level == null) {
            throw new IllegalArgumentException(
                    GeminiConstant.MESSAGE_LEVEL_NOT_FOUND.formatted(generateRequest.getDifficulty())
            );
        }

        AtomicInteger successCount = new AtomicInteger(0);
        for (int i = 1; i <= generateRequest.getCount(); i++) {
            boolean success = retryGenerate(i, generateRequest.getGrade(), generateRequest.getTopic(), level.getId(), successCount, generateRequest);
            if (!success) {
                log.warn(GeminiConstant.LOG_WARN_SKIP_AFTER_RETRIES, i, GeminiConstant.MAX_RETRIES);
            }
        }
        double percent = 100.0 * successCount.get() / generateRequest.getCount();
        log.info(GeminiConstant.LOG_INFO_TOTAL_SUCCESS, successCount.get(), generateRequest.getCount(), percent);
    }

    private boolean retryGenerate(int index, int grade, String topic, Long levelId, AtomicInteger successCount, GenerateRequest generateRequest) {
        QuestionTypeEnums questionType = generateRequest.getQuestionType();

        String prompt = (questionType == QuestionTypeEnums.ESSAY
                ? GeminiConstant.PROMPT_ESSAY
                : GeminiConstant.PROMPT_MULTIPLE_CHOICE)
                .formatted(grade, topic, index);

        for (int attempt = 1; attempt <= GeminiConstant.MAX_RETRIES; attempt++) {
            try {
                String rawResponse = geminiConfig.generateContent(prompt);
                log.debug("Gemini raw #{} (lần {}, loại {}): {}", index, attempt, questionType, rawResponse);

                CreationQuestionRequest request = parseAndBuildRequest(rawResponse, levelId, generateRequest);
                questionService.addQuestion(request);
                log.info(GeminiConstant.LOG_INFO_GENERATE_SUCCESS, index, grade, topic);
                successCount.incrementAndGet();
                return true;
            } catch (Exception e) {
                log.warn(GeminiConstant.LOG_WARN_RETRY_FAILED, attempt, index, e.getMessage());
                if (attempt == GeminiConstant.MAX_RETRIES) {
                    log.error(GeminiConstant.LOG_ERROR_TOTAL_FAILURE, index, GeminiConstant.MAX_RETRIES, e);
                }
            }
        }
        return false;
    }

    // GIỮ NGUYÊN @Override - KHÔNG ĐỘNG VÀO
    @Override
    public CreationQuestionRequest parseAndBuildRequest(String json, Long levelId) {
        throw new UnsupportedOperationException("Use the overloaded method with GenerateRequest");
    }

    // MỚI: method nội bộ, xử lý theo questionType
    private CreationQuestionRequest parseAndBuildRequest(String json, Long levelId, GenerateRequest generateRequest) {
        QuestionTypeEnums questionType = generateRequest.getQuestionType();
        JsonNode root = parseJson(json, questionType);

        String questionText = getText(root, "questionText", GeminiConstant.MESSAGE_EMPTY_QUESTION);
        String explanationText = getText(root, "explanationText", GeminiConstant.MESSAGE_EMPTY_EXPLANATION);
        BigDecimal points = getPoints(root);

        List<CreationOptionRequest> options = new ArrayList<>();
        if (questionType == QuestionTypeEnums.MULTIPLE_CHOICE) {
            options = parseOptions(root.path("options"), explanationText);
        }

        return CreationQuestionRequest.builder()
                .questionType(questionType.name())
                .questionText(questionText)
                .explanationText(explanationText)
                .imgUrl(null)
                .levelId(levelId)
                .points(points)
                .creationOptionRequests(options)
                .build();
    }

    private BigDecimal getPoints(JsonNode root) {
        JsonNode node = root.path("points");
        if (node.isMissingNode()) {
            log.warn(GeminiConstant.LOG_WARN_POINTS_MISSING);
            return BigDecimal.ONE;
        }
        try {
            if (node.isNumber()) return node.decimalValue();
            if (node.isTextual()) return new BigDecimal(node.asText().trim());
        } catch (Exception e) {
            log.warn(GeminiConstant.LOG_WARN_POINTS_INVALID, node.asText());
        }
        return BigDecimal.ONE;
    }

    private JsonNode parseJson(String json, QuestionTypeEnums questionType) {
        try {
            String cleaned = cleanJsonResponse(json);
            log.debug("JSON đã làm sạch: {}", cleaned);

            if (cleaned.isBlank()) throw new IllegalArgumentException(GeminiConstant.MESSAGE_JSON_EMPTY);

            JsonNode node = objectMapper.readTree(cleaned);
            log.debug("JSON parsed thành công: questionText={}, explanationText={}, có options={}",
                    node.has("questionText"),
                    node.has("explanationText"),
                    node.has("options"));

            // Log toàn bộ JSON để debug
            log.debug("JSON Node content: {}", node.toString());

            // Fix options nếu là object { "A": "...", "B": "..." }
            JsonNode optionsNode = node.path("options");
            if (optionsNode.isObject()) {
                List<JsonNode> fixed = new ArrayList<>();
                optionsNode.fields().forEachRemaining(entry -> {
                    String key = entry.getKey();
                    String value = entry.getValue().asText();
                    JsonNode opt = objectMapper.createObjectNode()
                            .put("text", key + ". " + value)
                            .put("isCorrect", false);
                    fixed.add(opt);
                });
                ((ObjectNode) node).set("options", objectMapper.valueToTree(fixed));
            }

            // Validate theo loại
            if (!node.has("questionText") || node.path("questionText").asText("").isBlank()) {
                log.error("❌ JSON thiếu questionText hoặc rỗng. Node: {}", node);
                throw new IllegalArgumentException("Gemini thiếu field 'questionText' trong JSON");
            }
            if (!node.has("explanationText") || node.path("explanationText").asText("").isBlank()) {
                log.error("❌ JSON thiếu explanationText hoặc rỗng. Node: {}", node);
                throw new IllegalArgumentException("Gemini thiếu field 'explanationText' trong JSON");
            }
            if (questionType == QuestionTypeEnums.MULTIPLE_CHOICE && !node.has("options")) {
                log.error("❌ Trắc nghiệm thiếu options. Node: {}", node);
                throw new IllegalArgumentException("Trắc nghiệm phải có field 'options'");
            }
            if (questionType == QuestionTypeEnums.MULTIPLE_CHOICE && !node.path("options").isArray()) {
                log.error("❌ options không phải mảng. Node: {}", node);
                throw new IllegalArgumentException("Field 'options' phải là mảng");
            }

            return node;
        } catch (JsonProcessingException e) {
            log.error(GeminiConstant.LOG_ERROR_PARSE_JSON, json);
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_JSON_INVALID.formatted(e.getMessage()), e);
        }
    }

    private String cleanJsonResponse(String raw) {
        if (raw == null) return "";
        String s = raw.trim();
        
        // Xóa markdown code block
        if (s.startsWith("```json")) s = s.substring(7);
        else if (s.startsWith("```")) s = s.substring(3);
        if (s.endsWith("```")) s = s.substring(0, s.length() - 3);
        s = s.trim();
        
        // Fix string bị cắt ngang (thiếu dấu " đóng)
        int quoteCount = 0;
        int lastColon = -1;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '"' && (i == 0 || s.charAt(i - 1) != '\\')) {
                quoteCount++;
            }
            if (c == ':') lastColon = i;
        }
        
        // Nếu có số lẻ dấu " → đang mở string chưa đóng
        if (quoteCount % 2 != 0) {
            // Nếu có dấu : gần đây → đang trong giá trị
            if (lastColon > 0 && lastColon > s.lastIndexOf('"')) {
                s += "\""; // Đóng string
            }
        }
        
        // Fix object/array chưa đóng
        int open = count(s, '{');
        int close = count(s, '}');
        int ob = count(s, '[');
        int cb = count(s, ']');
        
        // Đóng array trước, object sau
        while (ob > cb) {
            s += "]";
            cb++;
        }
        while (open > close) {
            s += "}";
            close++;
        }
        
        // Fix dấu phay thừa cuối cùng
        if (s.endsWith(",]")) s = s.substring(0, s.length() - 2) + "]";
        if (s.endsWith(",}")) s = s.substring(0, s.length() - 2) + "}";
        
        return s;
    }

    private int count(String s, char c) {
        return (int) s.chars().filter(ch -> ch == c).count();
    }

    private String getText(JsonNode node, String field, String msg) {
        String text = node.path(field).asText("").trim();
        if (text.isBlank()) throw new IllegalArgumentException(msg);
        return text;
    }

    private List<CreationOptionRequest> parseOptions(JsonNode optionsNode, String fullExplanation) {
        if (!optionsNode.isArray() || optionsNode.isEmpty()) {
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_OPTIONS_EMPTY);
        }

        List<CreationOptionRequest> list = new ArrayList<>();
        String correctReason = extractCorrectReason(fullExplanation);

        for (JsonNode opt : optionsNode) {
            String text = opt.path("text").asText("").trim();
            boolean isCorrect = opt.path("isCorrect").asBoolean();
            if (text.isBlank()) continue;

            String exp = isCorrect
                    ? GeminiConstant.EXPLANATION_CORRECT_PREFIX + correctReason
                    : GeminiConstant.EXPLANATION_WRONG_DEFAULT;

            exp = truncate(exp, GeminiConstant.MAX_OPTION_EXPLANATION_LENGTH);

            list.add(CreationOptionRequest.builder()
                    .optionText(text)
                    .isCorrect(isCorrect)
                    .explanationOption(exp)
                    .build());
        }

        if (list.stream().noneMatch(CreationOptionRequest::getIsCorrect) && !list.isEmpty()) {
            list.get(0).setIsCorrect(true);
            list.get(0).setExplanationOption(truncate(
                    GeminiConstant.EXPLANATION_AUTO_CORRECT,
                    GeminiConstant.MAX_OPTION_EXPLANATION_LENGTH
            ));
        }

        return list;
    }

    private String extractCorrectReason(String full) {
        if (full == null) return "";
        int idx = full.toLowerCase().indexOf("sai vì");
        return idx > 0 ? full.substring(0, idx).trim() : full;
    }

    private String truncate(String text, int max) {
        if (text == null) return "";
        return text.length() > max ? text.substring(0, max - 3) + "..." : text;
    }
}