package fpt.edugen_be.constant;

public class LessonConstant {

    private LessonConstant() {
        throw new IllegalStateException("Utility class");
    }


    
    public static final String RESOURCE_PATH = "/lesson";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";
    


    public static final String SWAGGER_TAG_NAME = "Quản lý bài học";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý bài học";

    // =====================================
    // Message
    // =====================================

    // Failed Message
    public static final String MESSAGE_FAILED_LESSON_NOT_FOUND = "Không tìm thấy bài học";
    public static final String MESSAGE_FAILED_CREATE_LESSON = "Tạo bài học thất bại";
    public static final String MESSAGE_FAILED_UPDATE_LESSON = "Cập nhật bài học thất bại";
    public static final String MESSAGE_FAILED_DELETE_LESSON = "Xóa bài học thất bại";
    public static final String MESSAGE_FAILED_RESTORE_LESSON = "Khôi phục bài học thất bại";

    // Success Message
    public static final String MESSAGE_SUCCESS_CREATE_LESSON = "Tạo bài học thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_LESSON = "Cập nhật bài học thành công";
    public static final String MESSAGE_SUCCESS_DELETE_LESSON = "Xóa bài học thành công";
    public static final String MESSAGE_SUCCESS_GET_LESSON = "Lấy thông tin bài học thành công";
    public static final String MESSAGE_SUCCESS_GET_ALL_LESSONS = "Lấy danh sách bài học thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_LESSON = "Khôi phục bài học thành công";

    // =====================================
    // Log
    // =====================================

    // Failed Log
    public static final String LOG_FAILED_LESSON_NOT_FOUND = "Lesson not found: {}";
    public static final String LOG_FAILED_CREATE_LESSON = "Failed to create lesson: {}";
    public static final String LOG_FAILED_UPDATE_LESSON = "Failed to update lesson: {}";
    public static final String LOG_FAILED_DELETE_LESSON = "Failed to delete lesson: {}";
    public static final String LOG_FAILED_RESTORE_LESSON = "Failed to restore lesson: {}";

    // Log Info
    public static final String LOG_INFO_SHOWING_LESSON = "Showing lesson: {}";
    public static final String LOG_INFO_CREATING_LESSON = "Creating lesson: {}";
    public static final String LOG_INFO_UPDATING_LESSON = "Updating lesson: {}";
    public static final String LOG_INFO_DELETING_LESSON = "Deleting lesson: {}";
    public static final String LOG_INFO_RESTORING_LESSON = "Restoring lesson: {}";
    
    // Success Log
    public static final String LOG_SUCCESS_CREATE_LESSON = "Lesson created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_LESSON = "Lesson updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_LESSON = "Lesson deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_LESSON = "Lesson restored successfully with ID: {}";
    
    // Validation Messages
    public static final String MESSAGE_FAILED_INVALID_LESSON_NOT_FOUND = "Bài học không tồn tại";
    public static final String MESSAGE_FAILED_INVALID_LESSON_NOT_DELETED = "Bài học chưa được xóa";
}

