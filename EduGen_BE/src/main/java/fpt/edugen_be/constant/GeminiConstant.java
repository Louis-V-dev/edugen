package fpt.edugen_be.constant;

public class GeminiConstant {

    private GeminiConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/gemini";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Tích hợp Gemini AI";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để tương tác và xử lý yêu cầu với Gemini AI";

    // Error messages
    public static final String MESSAGE_LEVEL_NOT_FOUND = "Không tìm thấy mức độ: '%s'";
    public static final String MESSAGE_JSON_EMPTY = "JSON rỗng";
    public static final String MESSAGE_JSON_INVALID = "JSON lỗi: %s";
    public static final String MESSAGE_MISSING_FIELDS = "Thiếu field bắt buộc";
    public static final String MESSAGE_OPTIONS_EMPTY = "options phải là mảng không rỗng";
    public static final String MESSAGE_EMPTY_QUESTION = "Câu hỏi trống";
    public static final String MESSAGE_EMPTY_EXPLANATION = "Giải thích trống";
    public static final String MESSAGE_EMPTY_ARRAY = "Gemini trả về array rỗng";
    public static final String MESSAGE_UNSUPPORTED_OPERATION = "Use the overloaded method with GenerateRequest";

    // Success messages
    public static final String MESSAGE_SUCCESS_GENERATE_QUESTIONS = "Đã gửi yêu cầu tạo %d câu hỏi thành công!";
    public static final String MESSAGE_SUCCESS_GENERATE_LESSON_PLAN = "Đã tạo giáo án thành công!";

    // Log messages - Info
    public static final String LOG_INFO_GENERATE_SUCCESS = "Tạo thành công câu hỏi #{}: Lớp {} - {}";
    public static final String LOG_INFO_TOTAL_SUCCESS = "Tạo thành công {}/{} câu hỏi";
    public static final String LOG_INFO_TOKEN_GENERATED = "Token generated successfully for username: {}";
    public static final String LOG_INFO_GENERATE_LESSON_PLAN_SUCCESS = "Tạo thành công giáo án: Lớp {} - {}";

    // Log messages - Debug
    public static final String LOG_DEBUG_START_GENERATE = "Bắt đầu generate câu hỏi #{} (lần thử {}/{})";
    public static final String LOG_DEBUG_RAW_RESPONSE = "Gemini raw response #{} (lần {}, loại {}): {}";
    public static final String LOG_DEBUG_PARSE_SUCCESS = "Đã parse thành công câu hỏi #{}: questionText length={}";
    public static final String LOG_DEBUG_JSON_CLEANED = "JSON đã làm sạch: {}";
    public static final String LOG_DEBUG_ADD_GRADE_PREFIX = "Đã tự động thêm prefix '(Khối {})' vào câu hỏi";
    public static final String LOG_DEBUG_FIX_GRADE_PREFIX = "Đã sửa prefix '(Khối X)' thành '(Khối {})'";
    public static final String LOG_DEBUG_FIX_OPTIONS = "Đã fix options từ object thành array: {} options";
    public static final String LOG_DEBUG_START_GENERATE_LESSON_PLAN = "Bắt đầu generate giáo án (lần thử {}/{})";
    public static final String LOG_DEBUG_PARSE_LESSON_PLAN_SUCCESS = "Đã parse thành công giáo án: title length={}";

    // Log messages - Warn
    public static final String LOG_WARN_RETRY_FAILED = "Lần {} thất bại #{}: {}";
    public static final String LOG_WARN_SKIP_AFTER_RETRIES = "Bỏ qua câu hỏi thứ {} sau {} lần thử";
    public static final String LOG_WARN_ARRAY_RESPONSE = "Gemini trả về array thay vì object, chỉ lấy phần tử đầu tiên. Array size: {}";
    public static final String LOG_WARN_ADD_QUESTION_FAILED = "Thêm câu hỏi #{} thất bại (không có exception nhưng addQuestion trả về false)";
    public static final String LOG_WARN_EXCEPTION_DETAILS = "Exception details: {}";
    public static final String LOG_WARN_RATE_LIMIT = "Gặp lỗi rate limiting (429) cho câu hỏi #{}, đợi {} giây trước khi retry...";
    public static final String LOG_WARN_RATE_LIMIT_SKIP = "Bỏ qua câu hỏi #{} do lỗi rate limiting (429) - đã thử {} lần";

    // Log messages - Error
    public static final String LOG_ERROR_PARSE_JSON = "Parse JSON thất bại: {}";
    public static final String LOG_ERROR_TOTAL_FAILURE = "Thất bại hoàn toàn #{}";
    public static final String LOG_ERROR_FIX_OPTIONS = "Lỗi khi fix options từ object thành array: {}";
    public static final String LOG_ERROR_CONVERT_OPTIONS = "Không thể convert options từ object thành array";

    // Configuration
    public static final int MAX_RETRIES = 4;
    public static final long DELAY_BETWEEN_QUESTIONS_MS = 5000; // 5 giây delay giữa các câu hỏi để tránh rate limit
    public static final long INITIAL_RATE_LIMIT_DELAY_MS = 10000; // 10 giây delay ban đầu cho lỗi 429
    public static final double RATE_LIMIT_BACKOFF_MULTIPLIER = 2.0; // Nhân đôi delay mỗi lần retry

    // Grade prefix format
    public static final String GRADE_PREFIX_FORMAT = "(Khối %d) ";
    public static final String GRADE_PREFIX_START = "(Khối";
    public static final String GRADE_PREFIX_CLOSING_PARENTHESIS = ")";
    public static final String OPTION_SEPARATOR = ". ";

    // Explanation constants
    public static final String EXPLANATION_CORRECT_PREFIX = "Đáp án đúng: ";
    public static final String EXPLANATION_WRONG_DEFAULT = "Sai vì: Không đúng với nội dung.";
    public static final String EXPLANATION_AUTO_CORRECT = "Đáp án đúng (tự động)";
    public static final String EXPLANATION_WRONG_KEYWORD = "sai vì";

    // JSON field names - matching @JsonProperty in DTOs
    public static final String JSON_FIELD_QUESTION_TEXT = "questionText";
    public static final String JSON_FIELD_EXPLANATION_TEXT = "explanationText";
    public static final String JSON_FIELD_OPTIONS = "options";
    public static final String JSON_FIELD_TEXT = "text";
    public static final String JSON_FIELD_IS_CORRECT = "isCorrect";

    // JSON cleaning patterns
    public static final String MARKDOWN_JSON_START = "```json";
    public static final String MARKDOWN_CODE_START = "```";
    public static final String MARKDOWN_CODE_END = "```";
    public static final String TRAILING_COMMA_ARRAY = ",]";
    public static final String TRAILING_COMMA_OBJECT = ",}";
    public static final char QUOTE_CHAR = '"';
    public static final char COLON_CHAR = ':';
    public static final char BRACE_OPEN = '{';
    public static final char BRACE_CLOSE = '}';
    public static final char BRACKET_OPEN = '[';
    public static final char BRACKET_CLOSE = ']';

    // Prompts
    public static final String PROMPT_MULTIPLE_CHOICE = """
        Bạn là giáo viên ngữ văn THPT. Tạo 1 câu hỏi trắc nghiệm lớp %d, chủ đề "%s".

        === YÊU CẦU ===
        - CHỈ TRẢ VỀ JSON THUẦN, KHÔNG thêm ```json, KHÔNG giải thích
        - 4 đáp án A B C D, chỉ 1 đúng (isCorrect: true)
        - Câu hỏi PHẢI bắt đầu bằng format: "(Khối %d) " + nội dung câu hỏi

        === FORMAT JSON BẮT BUỘC ===
        {
          "questionText": "(Khối %d) Nội dung câu hỏi",
          "explanationText": "Giải thích đáp án đúng. Giải thích tại sao các đáp án khác sai.",
          "options": [
            {"text": "A. Đáp án A", "isCorrect": false},
            {"text": "B. Đáp án B", "isCorrect": true},
            {"text": "C. Đáp án C", "isCorrect": false},
            {"text": "D. Đáp án D", "isCorrect": false}
          ]
        }

        === CÂU HỎI THỨ %d ===
        Hãy tạo câu hỏi và trả về JSON theo format trên. LƯU Ý: questionText PHẢI bắt đầu bằng "(Khối %d) ".
        """;

    public static final String PROMPT_ESSAY = """
        Bạn là giáo viên ngữ văn THPT. Tạo 1 câu hỏi tự luận lớp %d, chủ đề "%s".

        === YÊU CẦU ===
        - CHỈ TRẢ VỀ JSON THUẦN, KHÔNG thêm ```json, KHÔNG giải thích
        - Không có options (câu tự luận)
        - Câu hỏi PHẢI bắt đầu bằng format: "(Khối %d) " + nội dung câu hỏi

        === FORMAT JSON BẮT BUỘC ===
        {
          "questionText": "(Khối %d) Nội dung câu hỏi tự luận",
          "explanationText": "Hướng dẫn giải và gợi ý trả lời"
        }

        === CÂU HỎI THỨ %d ===
        Hãy tạo câu hỏi và trả về JSON theo format trên. LƯU Ý: questionText PHẢI bắt đầu bằng "(Khối %d) ".
        """;

    public static final String PROMPT_LESSON_PLAN = """
        Bạn là giáo viên ngữ văn THPT chuyên nghiệp. Tạo một giáo án chi tiết cho lớp %d, bài học: "%s".

        === THÔNG TIN ĐẦU VÀO ===
        - Khối lớp: %d
        - Tên bài học: %s
        - Thời lượng: %d phút
        - Số học sinh: %d
        - Môn học: %s

        === YÊU CẦU ===
        - CHỈ TRẢ VỀ JSON THUẦN, KHÔNG thêm ```json, KHÔNG giải thích
        - Giáo án phải phù hợp với chương trình giáo dục phổ thông Việt Nam
        - Nội dung phải cụ thể, chi tiết và có thể thực hiện ngay
        - Hoạt động phải được sắp xếp theo thứ tự logic: GIỚI THIỆU → HOẠT ĐỘNG CHÍNH → THỰC HÀNH → ĐÁNH GIÁ → KẾT THÚC

        === FORMAT JSON BẮT BUỘC ===
        {
          "title": "Tên giáo án (phải liên quan đến bài học)",
          "subject": "%s",
          "duration": %d,
          "students": %d,
          "objectives": [
            "Mục tiêu học tập 1 (kiến thức) - phải cụ thể, đo lường được",
            "Mục tiêu học tập 2 (kỹ năng) - phải cụ thể, đo lường được",
            "Mục tiêu học tập 3 (thái độ) - phải cụ thể, đo lường được"
          ],
          "materials": [
            "Sách giáo khoa Ngữ văn lớp %d",
            "Tài liệu tham khảo cụ thể",
            "Đồ dùng dạy học (nếu có): máy chiếu, bảng phụ, v.v."
          ],
          "activities": [
            {
              "uid": "act-0",
              "title": "Hoạt động 1: Giới thiệu bài học",
              "description": "Mô tả chi tiết: Giáo viên làm gì, học sinh làm gì, nội dung cụ thể, phương pháp, thời gian",
              "duration": 5,
              "type": "INTRODUCTION",
              "order": 0
            },
            {
              "uid": "act-1",
              "title": "Hoạt động 2: Hoạt động chính",
              "description": "Mô tả chi tiết: Nội dung giảng dạy, cách thức tổ chức, hoạt động của GV và HS, thời gian",
              "duration": 30,
              "type": "MAIN_ACTIVITY",
              "order": 1
            },
            {
              "uid": "act-2",
              "title": "Hoạt động 3: Thực hành/Luyện tập",
              "description": "Mô tả chi tiết: Bài tập cụ thể, nhiệm vụ của học sinh, cách đánh giá",
              "duration": 15,
              "type": "PRACTICE",
              "order": 2
            },
            {
              "uid": "act-3",
              "title": "Hoạt động 4: Đánh giá",
              "description": "Mô tả chi tiết: Hình thức đánh giá, cách thức thực hiện",
              "duration": 10,
              "type": "ASSESSMENT",
              "order": 3
            },
            {
              "uid": "act-4",
              "title": "Hoạt động 5: Kết thúc",
              "description": "Mô tả chi tiết: Tóm tắt bài học, giao bài tập về nhà cụ thể",
              "duration": 5,
              "type": "CONCLUSION",
              "order": 4
            }
          ],
          "assessment": {
            "type": "FORMATIVE",
            "questions": [
              "Câu hỏi đánh giá 1 (phải cụ thể, liên quan đến mục tiêu)",
              "Câu hỏi đánh giá 2 (phải cụ thể, liên quan đến mục tiêu)"
            ],
            "criteria": [
              "Tiêu chí đánh giá 1 (phải cụ thể, đo lường được)",
              "Tiêu chí đánh giá 2 (phải cụ thể, đo lường được)"
            ],
            "points": 10
          }
        }

        === LƯU Ý QUAN TRỌNG ===
        1. Tổng thời lượng các hoạt động phải bằng hoặc gần bằng %d phút (có thể chênh lệch ±5 phút)
        2. Mỗi activity.type PHẢI là một trong: INTRODUCTION, MAIN_ACTIVITY, PRACTICE, ASSESSMENT, CONCLUSION
        3. Activities PHẢI có order tăng dần: 0, 1, 2, 3, 4 (không được bỏ qua số)
        4. UID cho mỗi activity PHẢI là string duy nhất, format: "act-{order}"
        5. Assessment.type PHẢI là một trong: ORAL, FIFTEEN_MINUTE, PERIOD, MIDTERM, FINAL, FORMATIVE, SUMMATIVE
        6. Objectives PHẢI cụ thể, đo lường được (VD: "HS nêu được...", "HS phân tích được...", "HS thể hiện thái độ...")
        7. Materials PHẢI thực tế, có thể chuẩn bị được
        8. Activities.description PHẢI chi tiết, bao gồm: nội dung, phương pháp, hoạt động của GV và HS
        9. Title PHẢI liên quan trực tiếp đến bài học "%s"

        Hãy tạo giáo án và trả về JSON theo format trên.
        """;

    public static final String PROMPT_MULTIPLE_CHOICE_PASSAGE = """
        Bạn là giáo viên ngữ văn THPT. Tạo 1 câu hỏi trắc nghiệm lớp %d dựa trên bài đọc sau:

        === BÀI ĐỌC ===
        %s

        === YÊU CẦU ===
        - CHỈ TRẢ VỀ JSON THUẦN, KHÔNG thêm ```json, KHÔNG giải thích
        - 4 đáp án A B C D, chỉ 1 đúng (isCorrect: true)
        - Câu hỏi PHẢI bắt đầu bằng format: "(Khối %d) " + nội dung câu hỏi
        - Câu hỏi phải liên quan trực tiếp đến nội dung bài đọc
        - %s

        === FORMAT JSON BẮT BUỘC ===
        {
          "questionText": "(Khối %d) Nội dung câu hỏi",
          "explanationText": "Giải thích đáp án đúng. Giải thích tại sao các đáp án khác sai.",
          "options": [
            {"text": "A. Đáp án A", "isCorrect": false},
            {"text": "B. Đáp án B", "isCorrect": true},
            {"text": "C. Đáp án C", "isCorrect": false},
            {"text": "D. Đáp án D", "isCorrect": false}
          ]
        }

        === CÂU HỎI THỨ %d ===
        Hãy tạo câu hỏi và trả về JSON theo format trên. LƯU Ý: questionText PHẢI bắt đầu bằng "(Khối %d) ".
        """;

    public static final String PROMPT_ESSAY_PASSAGE = """
        Bạn là giáo viên ngữ văn THPT. Tạo 1 câu hỏi tự luận lớp %d dựa trên bài đọc sau:

        === BÀI ĐỌC ===
        %s

        === YÊU CẦU ===
        - CHỈ TRẢ VỀ JSON THUẦN, KHÔNG thêm ```json, KHÔNG giải thích
        - Không có options (câu tự luận)
        - Câu hỏi PHẢI bắt đầu bằng format: "(Khối %d) " + nội dung câu hỏi
        - Câu hỏi phải liên quan trực tiếp đến nội dung bài đọc
        - %s

        === FORMAT JSON BẮT BUỘC ===
        {
          "questionText": "(Khối %d) Nội dung câu hỏi tự luận",
          "explanationText": "Hướng dẫn giải và gợi ý trả lời"
        }

        === CÂU HỎI THỨ %d ===
        Hãy tạo câu hỏi và trả về JSON theo format trên. LƯU Ý: questionText PHẢI bắt đầu bằng "(Khối %d) ".
        """;
}
