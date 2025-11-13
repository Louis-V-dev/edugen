package fpt.edugen_be.constant;

public class StudentAnswerConstant {
    public static final String API_BASE_PATH = "/api/student-answers";
    
    // Messages
    public static final String MESSAGE_SUCCESS_SAVE_ANSWER = "Lưu câu trả lời thành công";
    public static final String MESSAGE_SUCCESS_GET_ANSWERS = "Lấy danh sách câu trả lời thành công";
    public static final String MESSAGE_SUCCESS_GET_ANSWER = "Lấy câu trả lời thành công";
    public static final String MESSAGE_SUCCESS_DELETE_ANSWER = "Xóa câu trả lời thành công";
    public static final String MESSAGE_FAILED_ANSWER_NOT_FOUND = "Không tìm thấy câu trả lời";
    public static final String MESSAGE_FAILED_QUESTION_NOT_FOUND = "Không tìm thấy câu hỏi";
    public static final String MESSAGE_FAILED_STUDENT_NOT_FOUND = "Không tìm thấy học sinh";
    public static final String MESSAGE_FAILED_EXAM_NOT_FOUND = "Không tìm thấy đề thi";
    public static final String MESSAGE_FAILED_INVALID_OPTION = "Option không hợp lệ";
    
    // Log messages
    public static final String LOG_INFO_SAVING_ANSWER = "Đang lưu câu trả lời cho student: {}, question: {}";
    public static final String LOG_INFO_GETTING_ANSWERS = "Đang lấy danh sách câu trả lời cho student: {}, session: {}";
    public static final String LOG_INFO_GETTING_ANSWER = "Đang lấy câu trả lời với ID: {}";
    public static final String LOG_SUCCESS_SAVE_ANSWER = "Lưu câu trả lời thành công với ID: {}";
    public static final String LOG_FAILED_ANSWER_NOT_FOUND = "Không tìm thấy câu trả lời với ID: {}";
    public static final String LOG_FAILED_QUESTION_NOT_FOUND = "Không tìm thấy câu hỏi với ID: {}";
}

