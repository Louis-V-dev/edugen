package fpt.edugen_be.constant;

public class QuestionConstant {

    private QuestionConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/questions";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;



    // Failed Message
    public static final String MESSAGE_FAILED_QUESTION_NOT_FOUND = "Không tìm thấy câu hỏi";
    public static final String MESSAGE_FAILED_INVALID_LEVEL = "Cấp độ câu hỏi không hợp lệ";
    public static final String MESSAGE_FAILED_INVALID_QUESTION_TYPE = "Loại câu hỏi không hợp lệ";
    public static final String MESSAGE_FAILED_CREATE_QUESTION = "Tạo câu hỏi thất bại";
    public static final String MESSAGE_FAILED_UPDATE_QUESTION = "Cập nhật câu hỏi thất bại";
    public static final String MESSAGE_FAILED_DELETE_QUESTION = "Xóa câu hỏi thất bại";
    public static final String MESSAGE_FAILED_LEVEL_ID_EMPTY = "Level ID không được để trống";
    public static final String MESSAGE_FAILED_LEVEL_NOT_FOUND = "Level không tồn tại với ID: %d";
    public static final String MESSAGE_FAILED_LEVEL_DELETED = "Level đã bị xóa: %d";

    // Success Message
    public static final String MESSAGE_SUCCESS_CREATE_QUESTION = "Tạo câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_QUESTION = "Cập nhật câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_DELETE_QUESTION = "Xóa câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_GET_QUESTION = "Lấy thông tin câu hỏi thành công";



    // Failed Log
    public static final String LOG_FAILED_QUESTION_NOT_FOUND = "Question not found: {}";
    public static final String LOG_FAILED_INVALID_LEVEL = "Invalid question level: {}";
    public static final String LOG_FAILED_INVALID_QUESTION_TYPE = "Invalid question type: {}";
    public static final String LOG_FAILED_CREATE_QUESTION = "Failed to create question: {}";
    public static final String LOG_FAILED_UPDATE_QUESTION = "Failed to update question: {}";
    public static final String LOG_FAILED_DELETE_QUESTION = "Failed to delete question: {}";

    // Log Info
    public static final String LOG_INFO_SHOWING_QUESTION = "Getting question: {}";
    public static final String LOG_INFO_CREATING_QUESTION = "Creating question: {}";
    public static final String LOG_INFO_UPDATING_QUESTION = "Updating question: {}";
    public static final String LOG_INFO_DELETING_QUESTION = "Deleting question: {}";
    public static final String LOG_INFO_VALIDATING_QUESTION_TYPE = "Validating question type: {}";
    public static final String LOG_INFO_VALIDATING_LEVEL = "Validating question level: {}";

    // Success Log
    public static final String LOG_SUCCESS_CREATE_QUESTION = "Question created successfully: {}";
    public static final String LOG_SUCCESS_UPDATE_QUESTION = "Question updated successfully: {}";
    public static final String LOG_SUCCESS_DELETE_QUESTION = "Question deleted successfully: {}";
    public static final String LOG_SUCCESS_VALID_QUESTION_TYPE = "Valid question type: {}";
    public static final String LOG_SUCCESS_VALID_LEVEL = "Valid question level: {}";
    public static final String LOG_SUCCESS_RESTORE_QUESTION = "Question restored successfully: {}";
    public static final String LOG_INFO_SEARCHING_QUESTIONS = "Searching questions with keyword: {}, gradeId: {}, topicId: {}, lessonId: {}, levelId: {}, questionType: {}";
}
