package fpt.edugen_be.constant;

public class LessonPlanConstant {

    private LessonPlanConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/lesson-plans";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";

    public static final String SWAGGER_TAG_NAME = "Quản lý giáo án";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý giáo án";

    // Pagination Defaults
    public static final String DEFAULT_PAGE = "1";
    public static final String DEFAULT_LIMIT = "10";

    // =====================================
    // Message
    // =====================================

    // Failed Message
    public static final String MESSAGE_FAILED_LESSON_PLAN_NOT_FOUND = "Không tìm thấy giáo án";
    public static final String MESSAGE_FAILED_CREATE_LESSON_PLAN = "Tạo giáo án thất bại";
    public static final String MESSAGE_FAILED_UPDATE_LESSON_PLAN = "Cập nhật giáo án thất bại";
    public static final String MESSAGE_FAILED_DELETE_LESSON_PLAN = "Xóa giáo án thất bại";
    public static final String MESSAGE_FAILED_RESTORE_LESSON_PLAN = "Khôi phục giáo án thất bại";
    public static final String MESSAGE_FAILED_LESSON_PLAN_DELETED = "Giáo án đã bị xóa và không thể cập nhật";
    public static final String MESSAGE_FAILED_LESSON_PLAN_NOT_DELETED = "Giáo án chưa được xóa";
    public static final String MESSAGE_FAILED_GRADE_NOT_FOUND = "Không tìm thấy khối lớp";
    public static final String MESSAGE_FAILED_GRADE_DELETED = "Khối lớp đã bị xóa";
    public static final String MESSAGE_FAILED_LESSON_NOT_FOUND = "Không tìm thấy bài học";
    public static final String MESSAGE_FAILED_LESSON_DELETED = "Bài học đã bị xóa";
    public static final String MESSAGE_FAILED_INVALID_STATUS = "Trạng thái giáo án không hợp lệ";
    public static final String MESSAGE_FAILED_INVALID_ACTIVITY_TYPE = "Loại hoạt động không hợp lệ";
    public static final String MESSAGE_FAILED_INVALID_ASSESSMENT_TYPE = "Loại đánh giá không hợp lệ";

    // Success Message
    public static final String MESSAGE_SUCCESS_CREATE_LESSON_PLAN = "Tạo giáo án thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_LESSON_PLAN = "Cập nhật giáo án thành công";
    public static final String MESSAGE_SUCCESS_DELETE_LESSON_PLAN = "Xóa giáo án thành công";
    public static final String MESSAGE_SUCCESS_GET_LESSON_PLAN = "Lấy thông tin giáo án thành công";
    public static final String MESSAGE_SUCCESS_GET_ALL_LESSON_PLANS = "Lấy danh sách giáo án thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_LESSON_PLAN = "Khôi phục giáo án thành công";

    // =====================================
    // Log
    // =====================================

    // Failed Log
    public static final String LOG_FAILED_LESSON_PLAN_NOT_FOUND = "Lesson plan not found: {}";
    public static final String LOG_FAILED_CREATE_LESSON_PLAN = "Failed to create lesson plan";
    public static final String LOG_FAILED_UPDATE_LESSON_PLAN = "Failed to update lesson plan: {}";
    public static final String LOG_FAILED_DELETE_LESSON_PLAN = "Failed to delete lesson plan: {}";
    public static final String LOG_FAILED_RESTORE_LESSON_PLAN = "Failed to restore lesson plan: {}";
    public static final String LOG_FAILED_GRADE_NOT_FOUND = "Grade not found: {}";
    public static final String LOG_FAILED_GRADE_DELETED = "Grade is deleted: {}";
    public static final String LOG_FAILED_LESSON_NOT_FOUND = "Lesson not found: {}";
    public static final String LOG_FAILED_LESSON_DELETED = "Lesson is deleted: {}";
    public static final String LOG_FAILED_INVALID_STATUS = "Invalid lesson plan status: {}";
    public static final String LOG_FAILED_INVALID_ACTIVITY_TYPE = "Invalid activity type: {}";
    public static final String LOG_FAILED_INVALID_ASSESSMENT_TYPE = "Invalid assessment type: {}";

    // Log Info
    public static final String LOG_INFO_SHOWING_LESSON_PLAN = "Showing lesson plan: {}";
    public static final String LOG_INFO_CREATING_LESSON_PLAN = "Creating lesson plan: {}";
    public static final String LOG_INFO_UPDATING_LESSON_PLAN = "Updating lesson plan: {}";
    public static final String LOG_INFO_DELETING_LESSON_PLAN = "Deleting lesson plan: {}";
    public static final String LOG_INFO_RESTORING_LESSON_PLAN = "Restoring lesson plan: {}";
    public static final String LOG_INFO_SEARCHING_LESSON_PLAN = "Searching lesson plans - page: {}, limit: {}, grade: {}, status: {}";

    // Success Log
    public static final String LOG_SUCCESS_CREATE_LESSON_PLAN = "Lesson plan created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_LESSON_PLAN = "Lesson plan updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_LESSON_PLAN = "Lesson plan deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_LESSON_PLAN = "Lesson plan restored successfully with ID: {}";
}

