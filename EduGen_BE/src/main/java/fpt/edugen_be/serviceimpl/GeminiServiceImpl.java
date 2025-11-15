package fpt.edugen_be.serviceimpl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.ai.chat.client.ChatClient;
import fpt.edugen_be.constant.GeminiConstant;
import fpt.edugen_be.dto.request.GenerateRequest;
import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import fpt.edugen_be.dto.request.question.CreationQuestionRequest;
import fpt.edugen_be.dto.request.GenerateLessonPlanRequest;
import fpt.edugen_be.dto.request.LessonPlanActivityRequest;
import fpt.edugen_be.dto.request.LessonPlanAssessmentRequest;
import fpt.edugen_be.dto.request.LessonPlanRequest;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import fpt.edugen_be.dto.response.gemini.GeminiActivityResponse;
import fpt.edugen_be.dto.response.gemini.GeminiAssessmentResponse;
import fpt.edugen_be.dto.response.gemini.GeminiLessonPlanResponse;
import fpt.edugen_be.dto.response.gemini.GeminiOptionResponse;
import fpt.edugen_be.dto.response.gemini.GeminiQuestionResponse;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.LessonActivityType;
import fpt.edugen_be.enums.LessonPlanStatus;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.repository.PassageRepository;
import fpt.edugen_be.service.GeminiService;
import fpt.edugen_be.service.GradeService;
import fpt.edugen_be.service.LessonPlanService;
import fpt.edugen_be.service.LessonService;
import fpt.edugen_be.service.QuestionService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class GeminiServiceImpl implements GeminiService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ChatClient.Builder chatClientBuilder;
    private final QuestionService questionService;
    private final LevelRepository levelRepository;
    private final GradeService gradeService;
    private final LessonService lessonService;
    private final LessonPlanService lessonPlanService;
    private final PassageRepository passageRepository;

    @Override
    public void generateAndSaveQuestion(GenerateRequest generateRequest) {
        // Validate levelId (bắt buộc)
        if (generateRequest.getLevelId() == null) {
            throw new IllegalArgumentException("levelId is required");
        }
        
        // Validate skillId (bắt buộc)
        if (generateRequest.getSkillId() == null) {
            throw new IllegalArgumentException("skillId is required");
        }
        
        // Lấy Level entity từ levelId
        Level level = levelRepository.findById(generateRequest.getLevelId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Level not found with id: " + generateRequest.getLevelId()
                ));

        // Lấy grade level (int) và lesson name (topic) từ DTO responses (nếu có)
        int gradeLevel = 10; // Default value
        String topic = ""; // Default value
        
        if (generateRequest.getGradeId() != null) {
            var gradeResponse = gradeService.getById(generateRequest.getGradeId());
            gradeLevel = gradeResponse.getGradeLevel();
        }
        
        if (generateRequest.getLessonId() != null) {
            var lessonResponse = lessonService.getById(generateRequest.getLessonId());
            topic = lessonResponse.getLessonName();
        }

        AtomicInteger successCount = new AtomicInteger(0);
        for (int i = 1; i <= generateRequest.getCount(); i++) {
            boolean success = retryGenerate(i, gradeLevel, topic, level.getId(), successCount, generateRequest);
            if (!success) {
                log.warn(GeminiConstant.LOG_WARN_SKIP_AFTER_RETRIES, i, GeminiConstant.MAX_RETRIES);
            }
            
            // Thêm delay giữa các câu hỏi để tránh rate limiting (trừ câu hỏi cuối cùng)
            if (i < generateRequest.getCount()) {
                try {
                    Thread.sleep(GeminiConstant.DELAY_BETWEEN_QUESTIONS_MS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    log.warn("Thread bị interrupt khi đợi delay giữa các câu hỏi");
                    break;
                }
            }
        }
        double percent = 100.0 * successCount.get() / generateRequest.getCount();
        log.info(GeminiConstant.LOG_INFO_TOTAL_SUCCESS, successCount.get(), generateRequest.getCount(), percent);
    }

    private boolean retryGenerate(int index, int grade, String topic, Long levelId, AtomicInteger successCount, GenerateRequest generateRequest) {
        QuestionTypeEnums questionType = generateRequest.getQuestionType();

        // Xác định prompt dựa trên passageId và customPrompt
        String prompt;
        if (generateRequest.getPassageId() != null) {
            // Nếu có passageId, sử dụng customPrompt hoặc prompt mặc định cho passage
            if (generateRequest.getCustomPrompt() != null && !generateRequest.getCustomPrompt().trim().isEmpty()) {
                // Sử dụng customPrompt từ user
                String passageContent = "";
                try {
                    var passage = passageRepository.findById(generateRequest.getPassageId()).orElse(null);
                    if (passage != null) {
                        passageContent = passage.getContent() != null ? passage.getContent() : "";
                    }
                } catch (Exception e) {
                    log.warn("Cannot fetch passage content: {}", e.getMessage());
                }
                
                // Tạo prompt với customPrompt và passage content
                String basePrompt = questionType == QuestionTypeEnums.ESSAY
                        ? GeminiConstant.PROMPT_ESSAY_PASSAGE
                        : GeminiConstant.PROMPT_MULTIPLE_CHOICE_PASSAGE;
                prompt = basePrompt.formatted(grade, passageContent, generateRequest.getCustomPrompt(), grade, grade, index, grade);
            } else {
                // Sử dụng prompt mặc định cho passage
                String passageContent = "";
                try {
                    var passage = passageRepository.findById(generateRequest.getPassageId()).orElse(null);
                    if (passage != null) {
                        passageContent = passage.getContent() != null ? passage.getContent() : "";
                    }
                } catch (Exception e) {
                    log.warn("Cannot fetch passage content: {}", e.getMessage());
                }
                
                String basePrompt = questionType == QuestionTypeEnums.ESSAY
                        ? GeminiConstant.PROMPT_ESSAY_PASSAGE
                        : GeminiConstant.PROMPT_MULTIPLE_CHOICE_PASSAGE;
                prompt = basePrompt.formatted(grade, passageContent, "Tạo câu hỏi phù hợp với nội dung bài đọc", grade, grade, index, grade);
            }
        } else {
            // Format prompt với grade được lặp lại 3 lần: 1 lần cho lớp, 2 lần cho format "(Khối X)"
            prompt = (questionType == QuestionTypeEnums.ESSAY
                    ? GeminiConstant.PROMPT_ESSAY
                    : GeminiConstant.PROMPT_MULTIPLE_CHOICE)
                    .formatted(grade, topic, grade, grade, index, grade);
        }

        for (int attempt = 1; attempt <= GeminiConstant.MAX_RETRIES; attempt++) {
            try {
                log.debug(GeminiConstant.LOG_DEBUG_START_GENERATE, index, attempt, GeminiConstant.MAX_RETRIES);
                
                ChatClient chatClient = chatClientBuilder.build();
                String rawResponse = chatClient.prompt()
                        .user(prompt)
                        .call()
                        .content();
                
                log.debug(GeminiConstant.LOG_DEBUG_RAW_RESPONSE, index, attempt, questionType, rawResponse);

                // Parse và build request - chỉ tạo 1 câu hỏi từ response
                CreationQuestionRequest request = parseAndBuildRequest(rawResponse, levelId, generateRequest, grade);
                
                log.debug(GeminiConstant.LOG_DEBUG_PARSE_SUCCESS, index, request.getQuestionText() != null ? request.getQuestionText().length() : 0);
                
                // Chỉ gọi addQuestionFromAI 1 lần - câu hỏi từ AI sẽ có status PENDING_APPROVAL
                boolean added = questionService.addQuestionFromAI(request);
                
                if (added) {
                    log.info(GeminiConstant.LOG_INFO_GENERATE_SUCCESS, index, grade, topic);
                    successCount.incrementAndGet();
                    return true; // Thoát ngay khi thành công, không retry nữa
                } else {
                    log.warn(GeminiConstant.LOG_WARN_ADD_QUESTION_FAILED, index);
                }
            } catch (Exception e) {
                log.warn(GeminiConstant.LOG_WARN_RETRY_FAILED, attempt, index, e.getMessage());
                log.warn(GeminiConstant.LOG_WARN_EXCEPTION_DETAILS, e.getClass().getSimpleName(), e);
                
                // Kiểm tra xem có phải lỗi rate limiting (429) không
                boolean isRateLimitError = isRateLimitError(e);
                
                if (isRateLimitError) {
                    // Nếu không phải lần retry cuối, thêm exponential backoff delay
                    if (attempt < GeminiConstant.MAX_RETRIES) {
                        long delayMs = calculateRateLimitDelay(attempt);
                        long delaySeconds = delayMs / 1000;
                        log.warn(GeminiConstant.LOG_WARN_RATE_LIMIT, index, delaySeconds);
                        try {
                            Thread.sleep(delayMs);
                        } catch (InterruptedException ie) {
                            Thread.currentThread().interrupt();
                            log.warn("Thread bị interrupt khi đợi rate limit delay");
                            return false;
                        }
                    } else {
                        // Lần retry cuối cùng vẫn bị rate limit
                        log.warn(GeminiConstant.LOG_WARN_RATE_LIMIT_SKIP, index, GeminiConstant.MAX_RETRIES);
                        log.error(GeminiConstant.LOG_ERROR_TOTAL_FAILURE, index, GeminiConstant.MAX_RETRIES, e);
                        return false;
                    }
                } else {
                    // Lỗi khác (không phải rate limit)
                    if (attempt == GeminiConstant.MAX_RETRIES) {
                        log.error(GeminiConstant.LOG_ERROR_TOTAL_FAILURE, index, GeminiConstant.MAX_RETRIES, e);
                        return false;
                    }
                    // Thêm delay nhỏ cho các lỗi khác (tránh spam)
                    try {
                        Thread.sleep(1000); // 1 giây delay cho lỗi thông thường
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        log.warn("Thread bị interrupt khi đợi delay");
                        return false;
                    }
                }
            }
        }
        return false;
    }

    @Override
    public CreationQuestionRequest parseAndBuildRequest(String json, Long levelId) {
        throw new UnsupportedOperationException(GeminiConstant.MESSAGE_UNSUPPORTED_OPERATION);
    }


    private CreationQuestionRequest parseAndBuildRequest(String json, Long levelId, GenerateRequest generateRequest, int gradeLevel) {
        QuestionTypeEnums questionType = generateRequest.getQuestionType();
        
        // Parse JSON thành DTO
        GeminiQuestionResponse response = parseJsonResponse(json, questionType);
        
        // Đảm bảo questionText có format "(Khối X) " ở đầu
        String questionText = response.getQuestionText().trim();
        String gradePrefix = String.format(GeminiConstant.GRADE_PREFIX_FORMAT, gradeLevel);
        if (!questionText.startsWith(GeminiConstant.GRADE_PREFIX_START)) {
            // Nếu không có "(Khối", thêm vào đầu
            questionText = gradePrefix + questionText;
            log.debug(GeminiConstant.LOG_DEBUG_ADD_GRADE_PREFIX, gradeLevel);
        } else if (!questionText.startsWith(gradePrefix)) {
            // Nếu có "(Khối" nhưng không đúng số, thay thế
            int startIdx = questionText.indexOf(GeminiConstant.GRADE_PREFIX_CLOSING_PARENTHESIS);
            if (startIdx > 0) {
                questionText = gradePrefix + questionText.substring(startIdx + 1).trim();
                log.debug(GeminiConstant.LOG_DEBUG_FIX_GRADE_PREFIX, gradeLevel);
            }
        }
        
        // Build CreationQuestionRequest từ DTO
        List<CreationOptionRequest> options = new ArrayList<>();
        if (questionType == QuestionTypeEnums.MULTIPLE_CHOICE && response.getOptions() != null) {
            options = parseOptionsFromDto(response.getOptions(), response.getExplanationText());
        }

        return CreationQuestionRequest.builder()
                .questionType(questionType.name())
                .questionText(questionText)
                .explanationText(response.getExplanationText().trim())
                .imgUrl(null)
                .levelId(levelId)
                .skillId(generateRequest.getSkillId()) // Set skillId từ GenerateRequest (đã validate ở trên)
                .gradeId(generateRequest.getGradeId()) // Set gradeId từ GenerateRequest (đã validate ở trên)
                .lessonId(generateRequest.getLessonId()) // Set lessonId từ GenerateRequest (đã validate ở trên)
                .passageId(generateRequest.getPassageId()) // Set passageId từ GenerateRequest (nếu có)
                .creationOptionRequests(options)
                .build();
    }
    
    // Parse JSON response từ Gemini và convert thành DTO
    private GeminiQuestionResponse parseJsonResponse(String json, QuestionTypeEnums questionType) {
        try {
            String cleaned = cleanJsonResponse(json);
            log.debug(GeminiConstant.LOG_DEBUG_JSON_CLEANED, cleaned);

            if (cleaned.isBlank()) {
                throw new IllegalArgumentException(GeminiConstant.MESSAGE_JSON_EMPTY);
            }

            // Parse thành JsonNode để kiểm tra xem có phải array không
            JsonNode rootNode = objectMapper.readTree(cleaned);
            
            // Nếu response là array, chỉ lấy phần tử đầu tiên
            if (rootNode.isArray()) {
                log.warn(GeminiConstant.LOG_WARN_ARRAY_RESPONSE, rootNode.size());
                if (rootNode.isEmpty()) {
                    throw new IllegalArgumentException(GeminiConstant.MESSAGE_EMPTY_ARRAY);
                }
                rootNode = rootNode.get(0);
            }
            
            // Fix options nếu cần
            fixOptionsIfNeeded(rootNode);
            
            // Deserialize thành DTO
            GeminiQuestionResponse response = objectMapper.treeToValue(rootNode, GeminiQuestionResponse.class);
            validateResponse(response, questionType);
            return response;
        } catch (JsonProcessingException e) {
            log.error(GeminiConstant.LOG_ERROR_PARSE_JSON, json);
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_JSON_INVALID.formatted(e.getMessage()), e);
        }
    }
    

    private void validateResponse(GeminiQuestionResponse response, QuestionTypeEnums questionType) {
        if (response.getQuestionText() == null || response.getQuestionText().isBlank()) {
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_EMPTY_QUESTION);
        }
        
        if (response.getExplanationText() == null || response.getExplanationText().isBlank()) {
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_EMPTY_EXPLANATION);
        }
        
        if (questionType == QuestionTypeEnums.MULTIPLE_CHOICE 
                && (response.getOptions() == null || response.getOptions().isEmpty())) {
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_OPTIONS_EMPTY);
        }
    }

    
    // Fix options nếu là object { "A": "...", "B": "..." } thành array - sử dụng DTO
    private void fixOptionsIfNeeded(JsonNode node) {
        JsonNode optionsNode = node.get(GeminiConstant.JSON_FIELD_OPTIONS);
        if (optionsNode != null && optionsNode.isObject() && !optionsNode.isEmpty()) {
            try {
                // Parse object thành Map<String, String>
                Map<String, String> optionsMap = objectMapper.convertValue(
                        optionsNode,
                        new TypeReference<LinkedHashMap<String, String>>() {}
                );
                
                // Convert Map thành List<GeminiOptionResponse> DTO
                List<GeminiOptionResponse> optionsList = new ArrayList<>();
                for (Map.Entry<String, String> entry : optionsMap.entrySet()) {
                    String key = entry.getKey();
                    String value = entry.getValue();
                    GeminiOptionResponse option = GeminiOptionResponse.builder()
                            .text(key + GeminiConstant.OPTION_SEPARATOR + value)
                            .isCorrect(false)
                            .build();
                    optionsList.add(option);
                }
                
                // Serialize List<GeminiOptionResponse> thành JsonNode array
                ArrayNode arrayNode = objectMapper.valueToTree(optionsList);
                ((ObjectNode) node).set(GeminiConstant.JSON_FIELD_OPTIONS, arrayNode);
                log.debug(GeminiConstant.LOG_DEBUG_FIX_OPTIONS, optionsList.size());
            } catch (Exception e) {
                log.error(GeminiConstant.LOG_ERROR_FIX_OPTIONS, e.getMessage(), e);
                throw new IllegalArgumentException(GeminiConstant.LOG_ERROR_CONVERT_OPTIONS, e);
            }
        }
    }
    

    private List<CreationOptionRequest> parseOptionsFromDto(List<GeminiOptionResponse> options, String fullExplanation) {
        if (options == null || options.isEmpty()) {
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_OPTIONS_EMPTY);
        }

        List<CreationOptionRequest> list = new ArrayList<>();
        String correctReason = extractCorrectReason(fullExplanation);

        for (GeminiOptionResponse opt : options) {
            String text = opt.getText();
            if (text == null || text.isBlank()) continue;

            Boolean isCorrect = opt.getIsCorrect();
            if (isCorrect == null) isCorrect = false;

            String exp = isCorrect
                    ? GeminiConstant.EXPLANATION_CORRECT_PREFIX + correctReason
                    : GeminiConstant.EXPLANATION_WRONG_DEFAULT;

            list.add(CreationOptionRequest.builder()
                    .optionText(text.trim())
                    .isCorrect(isCorrect)
                    .explanationOption(exp)
                    .build());
        }

        // Auto-correct nếu không có option nào đúng
        if (list.stream().noneMatch(CreationOptionRequest::getIsCorrect) && !list.isEmpty()) {
            CreationOptionRequest first = list.getFirst();
            first.setIsCorrect(true);
            first.setExplanationOption(GeminiConstant.EXPLANATION_AUTO_CORRECT);
        }

        return list;
    }


    private String cleanJsonResponse(String raw) {
        if (raw == null || raw.isBlank()) return "";
        
        String s = removeMarkdownCodeBlocks(raw.trim());
        s = fixUnclosedString(s);
        s = fixUnclosedBrackets(s);
        s = fixTrailingCommas(s);
        
        return s;
    }

    private String removeMarkdownCodeBlocks(String s) {
        if (s.startsWith(GeminiConstant.MARKDOWN_JSON_START)) {
            s = s.substring(GeminiConstant.MARKDOWN_JSON_START.length());
        } else if (s.startsWith(GeminiConstant.MARKDOWN_CODE_START)) {
            s = s.substring(GeminiConstant.MARKDOWN_CODE_START.length());
        }
        
        if (s.endsWith(GeminiConstant.MARKDOWN_CODE_END)) {
            s = s.substring(0, s.length() - GeminiConstant.MARKDOWN_CODE_END.length());
        }
        
        return s.trim();
    }

    private String fixUnclosedString(String s) {
        int quoteCount = 0;
        int lastColon = -1;
        
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == GeminiConstant.QUOTE_CHAR && (i == 0 || s.charAt(i - 1) != '\\')) {
                quoteCount++;
            }
            if (c == GeminiConstant.COLON_CHAR) {
                lastColon = i;
            }
        }
        
        // Nếu có số lẻ dấu " → đang mở string chưa đóng
        if (quoteCount % 2 != 0 && lastColon > 0 && lastColon > s.lastIndexOf(GeminiConstant.QUOTE_CHAR)) {
            s += GeminiConstant.QUOTE_CHAR;
        }
        
        return s;
    }

    private String fixUnclosedBrackets(String s) {
        int openBraces = count(s, GeminiConstant.BRACE_OPEN);
        int closeBraces = count(s, GeminiConstant.BRACE_CLOSE);
        int openBrackets = count(s, GeminiConstant.BRACKET_OPEN);
        int closeBrackets = count(s, GeminiConstant.BRACKET_CLOSE);
        
        int missingBrackets = openBrackets - closeBrackets;
        int missingBraces = openBraces - closeBraces;
        
        if (missingBrackets == 0 && missingBraces == 0) {
            return s;
        }
        
        // Đóng array trước, object sau - sử dụng StringBuilder để tránh string concatenation trong loop
        int totalMissing = missingBrackets + missingBraces;
        StringBuilder sb = new StringBuilder(s.length() + totalMissing);
        sb.append(s);
        for (int i = 0; i < missingBrackets; i++) {
            sb.append(GeminiConstant.BRACKET_CLOSE);
        }
        for (int i = 0; i < missingBraces; i++) {
            sb.append(GeminiConstant.BRACE_CLOSE);
        }
        
        return sb.toString();
    }

    private String fixTrailingCommas(String s) {
        if (s.endsWith(GeminiConstant.TRAILING_COMMA_ARRAY)) {
            s = s.substring(0, s.length() - GeminiConstant.TRAILING_COMMA_ARRAY.length()) + GeminiConstant.BRACKET_CLOSE;
        }
        if (s.endsWith(GeminiConstant.TRAILING_COMMA_OBJECT)) {
            s = s.substring(0, s.length() - GeminiConstant.TRAILING_COMMA_OBJECT.length()) + GeminiConstant.BRACE_CLOSE;
        }
        return s;
    }

    private int count(String s, char c) {
        return (int) s.chars().filter(ch -> ch == c).count();
    }


    private String extractCorrectReason(String full) {
        if (full == null) return "";
        int idx = full.toLowerCase().indexOf(GeminiConstant.EXPLANATION_WRONG_KEYWORD);
        return idx > 0 ? full.substring(0, idx).trim() : full;
    }

    /**
     * Kiểm tra xem exception có phải là lỗi rate limiting (429) không
     */
    private boolean isRateLimitError(Exception e) {
        if (e == null) return false;
        
        String message = e.getMessage();
        if (message == null) return false;
        
        // Kiểm tra message có chứa "429" hoặc "RESOURCE_EXHAUSTED" không
        String upperMessage = message.toUpperCase();
        return upperMessage.contains("429") 
            || upperMessage.contains("RESOURCE_EXHAUSTED")
            || upperMessage.contains("RATE LIMIT")
            || upperMessage.contains("TOO MANY REQUESTS");
    }

    /**
     * Tính toán delay cho exponential backoff khi gặp lỗi rate limiting
     * Delay tăng dần: 5s, 10s, 20s, 40s...
     */
    private long calculateRateLimitDelay(int attempt) {
        return (long) (GeminiConstant.INITIAL_RATE_LIMIT_DELAY_MS 
            * Math.pow(GeminiConstant.RATE_LIMIT_BACKOFF_MULTIPLIER, attempt - 1));
    }

    @Override
    public LessonPlanResponse generateAndSaveLessonPlan(GenerateLessonPlanRequest generateRequest) {
        // Validate required fields
        if (generateRequest.getGradeId() == null) {
            throw new IllegalArgumentException("gradeId is required");
        }
        if (generateRequest.getLessonId() == null) {
            throw new IllegalArgumentException("lessonId is required");
        }

        // Get grade and lesson information
        var gradeResponse = gradeService.getById(generateRequest.getGradeId());
        var lessonResponse = lessonService.getById(generateRequest.getLessonId());
        
        // Handle nullable Integer from gradeLevel - explicitly convert to int
        int gradeLevel = gradeResponse.getGradeLevel() != null 
                ? gradeResponse.getGradeLevel().intValue() 
                : 10; // Default to grade 10 if null
        String lessonName = lessonResponse.getLessonName() != null 
                ? lessonResponse.getLessonName() 
                : "Bài học";
        String subject = generateRequest.getSubject() != null && !generateRequest.getSubject().isBlank() 
                ? generateRequest.getSubject() 
                : "Ngữ văn";
        // Explicitly convert Integer to int for duration
        int duration = (generateRequest.getDuration() != null && generateRequest.getDuration() > 0) 
                ? generateRequest.getDuration().intValue() 
                : 45; // Default 45 minutes
        // Explicitly convert Integer to int for students
        int students = (generateRequest.getStudents() != null && generateRequest.getStudents() > 0) 
                ? generateRequest.getStudents().intValue() 
                : 30; // Default 30 students

        // Format prompt with parameters
        // Prompt has 13 format specifiers in order:
        // 1. %d (gradeLevel) - line 144
        // 2. %s (lessonName) - line 144
        // 3. %d (gradeLevel) - line 147
        // 4. %s (lessonName) - line 148
        // 5. %d (duration) - line 149
        // 6. %d (students) - line 150
        // 7. %s (subject) - line 151
        // 8. %s (subject) - line 162
        // 9. %d (duration) - line 163
        // 10. %d (students) - line 164
        // 11. %d (gradeLevel) - line 171
        // 12. %d (duration) - line 232
        // 13. %s (lessonName) - line 240
        String prompt = GeminiConstant.PROMPT_LESSON_PLAN.formatted(
                gradeLevel,    // 1. %d - role description
                lessonName,    // 2. %s - role description
                gradeLevel,    // 3. %d - input info (grade)
                lessonName,    // 4. %s - input info (lesson)
                duration,      // 5. %d - input info (duration)
                students,      // 6. %d - input info (students)
                subject,       // 7. %s - input info (subject)
                subject,       // 8. %s - JSON format (subject)
                duration,      // 9. %d - JSON format (duration)
                students,      // 10. %d - JSON format (students)
                gradeLevel,    // 11. %d - JSON format (grade in materials)
                duration,      // 12. %d - time requirement note
                lessonName     // 13. %s - title requirement note
        );

        // Retry logic with exponential backoff
        for (int attempt = 1; attempt <= GeminiConstant.MAX_RETRIES; attempt++) {
            try {
                log.debug(GeminiConstant.LOG_DEBUG_START_GENERATE_LESSON_PLAN, attempt, GeminiConstant.MAX_RETRIES);
                
                ChatClient chatClient = chatClientBuilder.build();
                String rawResponse = chatClient.prompt()
                        .user(prompt)
                        .call()
                        .content();
                
                log.debug(GeminiConstant.LOG_DEBUG_RAW_RESPONSE, "lesson-plan", attempt, "lesson-plan", rawResponse);

                // Parse and build LessonPlanRequest
                LessonPlanRequest request = parseAndBuildLessonPlanRequest(rawResponse, generateRequest, gradeLevel);
                
                log.debug(GeminiConstant.LOG_DEBUG_PARSE_LESSON_PLAN_SUCCESS, 
                        request.getTitle() != null ? request.getTitle().length() : 0);
                
                // Create lesson plan (status is already set to DRAFT in parseAndBuildLessonPlanRequest)
                LessonPlanResponse response = lessonPlanService.create(request);
                
                log.info(GeminiConstant.LOG_INFO_GENERATE_LESSON_PLAN_SUCCESS, gradeLevel, lessonName);
                return response;
                
            } catch (Exception e) {
                log.warn(GeminiConstant.LOG_WARN_RETRY_FAILED, attempt, "lesson-plan", e.getMessage());
                log.warn(GeminiConstant.LOG_WARN_EXCEPTION_DETAILS, e.getClass().getSimpleName(), e);
                
                // Check if it's a rate limit error
                boolean isRateLimitError = isRateLimitError(e);
                
                if (isRateLimitError) {
                    if (attempt < GeminiConstant.MAX_RETRIES) {
                        long delayMs = calculateRateLimitDelay(attempt);
                        long delaySeconds = delayMs / 1000;
                        log.warn(GeminiConstant.LOG_WARN_RATE_LIMIT, "lesson-plan", delaySeconds);
                        try {
                            Thread.sleep(delayMs);
                        } catch (InterruptedException ie) {
                            Thread.currentThread().interrupt();
                            log.warn("Thread bị interrupt khi đợi rate limit delay");
                            throw new RuntimeException("Generation interrupted", ie);
                        }
                    } else {
                        log.warn(GeminiConstant.LOG_WARN_RATE_LIMIT_SKIP, "lesson-plan", GeminiConstant.MAX_RETRIES);
                        throw new RuntimeException("Failed to generate lesson plan after " + GeminiConstant.MAX_RETRIES + " attempts due to rate limiting", e);
                    }
                } else {
                    if (attempt == GeminiConstant.MAX_RETRIES) {
                        log.error(GeminiConstant.LOG_ERROR_TOTAL_FAILURE, "lesson-plan", GeminiConstant.MAX_RETRIES, e);
                        throw new RuntimeException("Failed to generate lesson plan after " + GeminiConstant.MAX_RETRIES + " attempts", e);
                    }
                    // Small delay for other errors
                    try {
                        Thread.sleep(1000);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        log.warn("Thread bị interrupt khi đợi delay");
                        throw new RuntimeException("Generation interrupted", ie);
                    }
                }
            }
        }
        
        throw new RuntimeException("Failed to generate lesson plan");
    }

    private LessonPlanRequest parseAndBuildLessonPlanRequest(String json, GenerateLessonPlanRequest generateRequest, int gradeLevel) {
        try {
            // Parse JSON response
            GeminiLessonPlanResponse response = parseLessonPlanJsonResponse(json);
            
            // Validate response
            validateLessonPlanResponse(response);
            
            // Convert activities
            List<LessonPlanActivityRequest> activities = new ArrayList<>();
            if (response.getActivities() != null) {
                for (GeminiActivityResponse activityResponse : response.getActivities()) {
                    LessonPlanActivityRequest activity = new LessonPlanActivityRequest(
                            activityResponse.getUid(),
                            activityResponse.getTitle() != null ? activityResponse.getTitle().trim() : "",
                            activityResponse.getDescription() != null ? activityResponse.getDescription().trim() : null,
                            activityResponse.getDuration() != null ? activityResponse.getDuration() : 0,
                            activityResponse.getType() != null ? activityResponse.getType().trim() : LessonActivityType.MAIN_ACTIVITY.name(),
                            activityResponse.getOrder() != null ? activityResponse.getOrder() : activities.size()
                    );
                    activities.add(activity);
                }
            }
            
            // Convert assessment
            LessonPlanAssessmentRequest assessment = null;
            if (response.getAssessment() != null) {
                GeminiAssessmentResponse assessmentResponse = response.getAssessment();
                assessment = new LessonPlanAssessmentRequest(
                        assessmentResponse.getType() != null ? assessmentResponse.getType().trim() : AssessmentType.FORMATIVE.name(),
                        assessmentResponse.getQuestions() != null ? assessmentResponse.getQuestions() : new ArrayList<>(),
                        assessmentResponse.getCriteria() != null ? assessmentResponse.getCriteria() : new ArrayList<>(),
                        assessmentResponse.getPoints() != null ? assessmentResponse.getPoints() : 10
                );
            }
            
            // Convert to LessonPlanRequest using constructor
            LessonPlanRequest request = new LessonPlanRequest(
                    generateRequest.getGradeId(),
                    generateRequest.getLessonId(),
                    response.getTitle() != null ? response.getTitle().trim() : "",
                    LessonPlanStatus.DRAFT.name(), // Set status to DRAFT for AI-generated lesson plans
                    response.getDuration() != null ? response.getDuration() : (generateRequest.getDuration() != null ? generateRequest.getDuration() : 45),
                    response.getStudents() != null ? response.getStudents() : (generateRequest.getStudents() != null ? generateRequest.getStudents() : 30),
                    response.getObjectives() != null ? response.getObjectives() : new ArrayList<>(),
                    response.getMaterials() != null ? response.getMaterials() : new ArrayList<>(),
                    activities,
                    assessment,
                    null // createdById - will be set by authentication context
            );
            
            return request;
            
        } catch (JsonProcessingException e) {
            log.error(GeminiConstant.LOG_ERROR_PARSE_JSON, json);
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_JSON_INVALID.formatted(e.getMessage()), e);
        }
    }

    private GeminiLessonPlanResponse parseLessonPlanJsonResponse(String json) throws JsonProcessingException {
        String cleaned = cleanJsonResponse(json);
        log.debug(GeminiConstant.LOG_DEBUG_JSON_CLEANED, cleaned);

        if (cleaned.isBlank()) {
            throw new IllegalArgumentException(GeminiConstant.MESSAGE_JSON_EMPTY);
        }

        // Parse JSON
        JsonNode rootNode = objectMapper.readTree(cleaned);
        
        // If response is array, take first element
        if (rootNode.isArray()) {
            log.warn(GeminiConstant.LOG_WARN_ARRAY_RESPONSE, rootNode.size());
            if (rootNode.isEmpty()) {
                throw new IllegalArgumentException(GeminiConstant.MESSAGE_EMPTY_ARRAY);
            }
            rootNode = rootNode.get(0);
        }
        
        // Deserialize to DTO
        return objectMapper.treeToValue(rootNode, GeminiLessonPlanResponse.class);
    }

    private void validateLessonPlanResponse(GeminiLessonPlanResponse response) {
        if (response.getTitle() == null || response.getTitle().isBlank()) {
            throw new IllegalArgumentException("Title không được để trống");
        }
        if (response.getObjectives() == null || response.getObjectives().isEmpty()) {
            throw new IllegalArgumentException("Objectives không được để trống");
        }
        if (response.getActivities() == null || response.getActivities().isEmpty()) {
            throw new IllegalArgumentException("Activities không được để trống");
        }
    }

}
