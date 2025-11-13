package fpt.edugen_be.constant;

public class GeminiConstant {

    public static final String RESOURCE_PATH = "/gemini";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Tích hợp Gemini AI";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để tương tác và xử lý yêu cầu với Gemini AI";


    public static final String MESSAGE_LEVEL_NOT_FOUND = "Không tìm thấy mức độ: '%s'";
    public static final String MESSAGE_JSON_EMPTY = "JSON rỗng";
    public static final String MESSAGE_JSON_INVALID = "JSON lỗi: %s";
    public static final String MESSAGE_MISSING_FIELDS = "Thiếu field bắt buộc";
    public static final String MESSAGE_OPTIONS_EMPTY = "options phải là mảng không rỗng";
    public static final String MESSAGE_EMPTY_QUESTION = "Câu hỏi trống";
    public static final String MESSAGE_EMPTY_EXPLANATION = "Giải thích trống";

    public static final String LOG_INFO_GENERATE_SUCCESS = "Tạo thành công câu hỏi #{}: Lớp {} - {}";
    public static final String LOG_INFO_TOTAL_SUCCESS = "Tạo thành công {}/{} câu hỏi";
    public static final String LOG_INFO_TOKEN_GENERATED = "Token generated successfully for username: {}";

    public static final String LOG_WARN_RETRY_FAILED = "Lần {} thất bại #{}: {}";
    public static final String LOG_WARN_SKIP_AFTER_RETRIES = "Bỏ qua câu hỏi thứ {} sau {} lần thử";
    public static final String LOG_ERROR_PARSE_JSON = "Parse JSON thất bại: {}";
    public static final String LOG_ERROR_TOTAL_FAILURE = "Thất bại hoàn toàn #{}";

    public static final int MAX_RETRIES = 2;
    public static final int MAX_OPTION_EXPLANATION_LENGTH = 250;

    public static final String EXPLANATION_CORRECT_PREFIX = "Đáp án đúng: ";
    public static final String EXPLANATION_WRONG_DEFAULT = "Sai vì: Không đúng với nội dung.";
    public static final String EXPLANATION_AUTO_CORRECT = "Đáp án đúng (tự động)";


    public static final String PROMPT_MULTIPLE_CHOICE = """
        Bạn là giáo viên ngữ văn THPT. Tạo 1 câu hỏi trắc nghiệm lớp %d, chủ đề "%s".

        === YÊU CẦU ===
        - CHỈ TRẢ VỀ JSON THUẦN, KHÔNG thêm ```json, KHÔNG giải thích
        - 4 đáp án A B C D, chỉ 1 đúng (isCorrect: true)

        === FORMAT JSON BẮT BUỘC ===
        {
          "questionText": "Nội dung câu hỏi",
          "explanationText": "Giải thích đáp án đúng. Giải thích tại sao các đáp án khác sai.",
          "options": [
            {"text": "A. Đáp án A", "isCorrect": false},
            {"text": "B. Đáp án B", "isCorrect": true},
            {"text": "C. Đáp án C", "isCorrect": false},
            {"text": "D. Đáp án D", "isCorrect": false}
          ]
        }

        === CÂU HỎI THỨ %d ===
        Hãy tạo câu hỏi và trả về JSON theo format trên.
        """;

    public static final String PROMPT_ESSAY = """
        Bạn là giáo viên ngữ văn THPT. Tạo 1 câu hỏi tự luận lớp %d, chủ đề "%s".

        === YÊU CẦU ===
        - CHỈ TRẢ VỀ JSON THUẦN, KHÔNG thêm ```json, KHÔNG giải thích
        - Không có options (câu tự luận)

        === FORMAT JSON BẮT BUỘC ===
        {
          "questionText": "Nội dung câu hỏi tự luận",
          "explanationText": "Hướng dẫn giải và gợi ý trả lời"
        }

        === CÂU HỎI THỨ %d ===
        Hãy tạo câu hỏi và trả về JSON theo format trên.
        """;
}
