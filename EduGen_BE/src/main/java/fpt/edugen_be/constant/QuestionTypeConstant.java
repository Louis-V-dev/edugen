package fpt.edugen_be.constant;

public class QuestionTypeConstant {

    private QuestionTypeConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/question-types";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    // Swagger
    public static final String SWAGGER_TAG_NAME = "Quản lý loại câu hỏi";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý loại câu hỏi";

    // Failed Message
    public static final String MESSAGE_FAILED_QUESTION_TYPE_NOT_FOUND = "Không tìm thấy loại câu hỏi";
    public static final String MESSAGE_FAILED_QUESTION_TYPE_ALREADY_EXISTS = "Loại câu hỏi đã tồn tại";
    public static final String MESSAGE_FAILED_QUESTION_TYPE_NOT_DELETED = "Loại câu hỏi chưa bị xóa";

    // Success Message
    public static final String MESSAGE_SUCCESS_GET_ALL_QUESTION_TYPES = "Lấy danh sách loại câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_GET_QUESTION_TYPE = "Lấy thông tin loại câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_CREATE_QUESTION_TYPE = "Tạo loại câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_QUESTION_TYPE = "Cập nhật loại câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_DELETE_QUESTION_TYPE = "Xóa loại câu hỏi thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_QUESTION_TYPE = "Khôi phục loại câu hỏi thành công";

    // =====================================
    // Validation Messages
    // =====================================
    public static final String MESSAGE_FAILED_INVALID_QUESTION_TYPE_NOT_FOUND = "Loại câu hỏi không tồn tại";
    public static final String MESSAGE_FAILED_INVALID_QUESTION_TYPE_ALREADY_EXISTS = "Loại câu hỏi với tên này đã tồn tại";
    public static final String MESSAGE_FAILED_INVALID_QUESTION_TYPE_NOT_DELETED = "Loại câu hỏi chưa được xóa";

    // =====================================
    // Logs
    // =====================================

    // Failed Logs
    public static final String LOG_FAILED_QUESTION_TYPE_NOT_FOUND = "QuestionType not found: {}";
    public static final String LOG_FAILED_CREATE_QUESTION_TYPE = "Failed to create question type: {}";
    public static final String LOG_FAILED_UPDATE_QUESTION_TYPE = "Failed to update question type: {}";
    public static final String LOG_FAILED_DELETE_QUESTION_TYPE = "Failed to delete question type: {}";
    public static final String LOG_FAILED_RESTORE_QUESTION_TYPE = "Failed to restore question type: {}";

    // Log Info (before operations)
    public static final String LOG_INFO_SHOWING_QUESTION_TYPE = "Showing question type: {}";
    public static final String LOG_INFO_CREATING_QUESTION_TYPE = "Creating question type: {}";
    public static final String LOG_INFO_UPDATING_QUESTION_TYPE = "Updating question type: {}";
    public static final String LOG_INFO_DELETING_QUESTION_TYPE = "Deleting question type: {}";
    public static final String LOG_INFO_RESTORING_QUESTION_TYPE = "Restoring question type: {}";

    // Success Logs (after operations)
    public static final String LOG_SUCCESS_CREATE_QUESTION_TYPE = "QuestionType created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_QUESTION_TYPE = "QuestionType updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_QUESTION_TYPE = "QuestionType deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_QUESTION_TYPE = "QuestionType restored successfully with ID: {}";
}
