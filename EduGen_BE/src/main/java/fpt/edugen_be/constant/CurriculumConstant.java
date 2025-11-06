package fpt.edugen_be.constant;

public class CurriculumConstant {

    private CurriculumConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/curriculum";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    // Swagger
    public static final String SWAGGER_TAG_NAME = "Quản lý giáo trình";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý giáo trình";

    // Failed Message
    public static final String MESSAGE_FAILED_CURRICULUM_NOT_FOUND = "Không tìm thấy giáo trình";
    public static final String MESSAGE_FAILED_CURRICULUM_ALREADY_EXISTS = "Giáo trình đã tồn tại";
    public static final String MESSAGE_FAILED_CURRICULUM_NOT_DELETED = "Giáo trình chưa được xóa";
    public static final String MESSAGE_FAILED_GRADE_NOT_FOUND = "Không tìm thấy khối lớp";

    // Success Message
    public static final String MESSAGE_SUCCESS_GET_ALL_CURRICULUMS = "Lấy danh sách giáo trình thành công";
    public static final String MESSAGE_SUCCESS_GET_CURRICULUM = "Lấy thông tin giáo trình thành công";
    public static final String MESSAGE_SUCCESS_CREATE_CURRICULUM = "Tạo giáo trình thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_CURRICULUM = "Cập nhật giáo trình thành công";
    public static final String MESSAGE_SUCCESS_DELETE_CURRICULUM = "Xóa giáo trình thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_CURRICULUM = "Khôi phục giáo trình thành công";

    // =====================================
    // Validation Messages
    // =====================================
    public static final String MESSAGE_FAILED_INVALID_CURRICULUM_NOT_FOUND = "Giáo trình không tồn tại";
    public static final String MESSAGE_FAILED_INVALID_CURRICULUM_ALREADY_EXISTS = "Giáo trình với tên này đã tồn tại trong khối lớp";
    public static final String MESSAGE_FAILED_INVALID_CURRICULUM_NOT_DELETED = "Giáo trình chưa được xóa";

    // =====================================
    // Logs
    // =====================================

    // Failed Logs
    public static final String LOG_FAILED_CURRICULUM_NOT_FOUND = "Curriculum not found: {}";
    public static final String LOG_FAILED_CREATE_CURRICULUM = "Failed to create curriculum: {}";
    public static final String LOG_FAILED_UPDATE_CURRICULUM = "Failed to update curriculum: {}";
    public static final String LOG_FAILED_DELETE_CURRICULUM = "Failed to delete curriculum: {}";
    public static final String LOG_FAILED_RESTORE_CURRICULUM = "Failed to restore curriculum: {}";

    // Log Info (before operations)
    public static final String LOG_INFO_SHOWING_CURRICULUM = "Showing curriculum: {}";
    public static final String LOG_INFO_CREATING_CURRICULUM = "Creating curriculum: {}";
    public static final String LOG_INFO_UPDATING_CURRICULUM = "Updating curriculum: {}";
    public static final String LOG_INFO_DELETING_CURRICULUM = "Deleting curriculum: {}";
    public static final String LOG_INFO_RESTORING_CURRICULUM = "Restoring curriculum: {}";

    // Success Logs (after operations)
    public static final String LOG_SUCCESS_CREATE_CURRICULUM = "Curriculum created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_CURRICULUM = "Curriculum updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_CURRICULUM = "Curriculum deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_CURRICULUM = "Curriculum restored successfully with ID: {}";
}


