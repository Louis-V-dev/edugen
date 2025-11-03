package fpt.edugen_be.constant;

public class LevelConstant {
    // API Paths
    public static final String API_BASE_PATH = "/api/levels";
    public static final String RESTORE_PATH = "/{id}/restore";

    // Swagger
    public static final String SWAGGER_TAG_NAME = "Level Management";
    public static final String SWAGGER_TAG_DESCRIPTION = "APIs quản lý mức độ (Level)";

    // Messages
    public static final String MESSAGE_SUCCESS_GET_ALL_LEVELS = "Lấy danh sách mức độ thành công";
    public static final String MESSAGE_SUCCESS_GET_LEVEL = "Lấy thông tin mức độ thành công";
    public static final String MESSAGE_SUCCESS_CREATE_LEVEL = "Tạo mức độ thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_LEVEL = "Cập nhật mức độ thành công";
    public static final String MESSAGE_SUCCESS_DELETE_LEVEL = "Xóa mức độ thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_LEVEL = "Khôi phục mức độ thành công";

    // Error Messages
    public static final String MESSAGE_FAILED_INVALID_LEVEL_NOT_FOUND = "Không tìm thấy mức độ";
    public static final String MESSAGE_FAILED_INVALID_LEVEL_NOT_DELETED = "Mức độ chưa bị xóa";

    // Log Messages - Info
    public static final String LOG_INFO_SHOWING_LEVEL = "Showing level with id: {}";
    public static final String LOG_INFO_CREATING_LEVEL = "Creating new level: {}";
    public static final String LOG_INFO_UPDATING_LEVEL = "Updating level with id: {}";
    public static final String LOG_INFO_DELETING_LEVEL = "Deleting level with id: {}";
    public static final String LOG_INFO_RESTORING_LEVEL = "Restoring level with id: {}";

    // Log Messages - Success
    public static final String LOG_SUCCESS_CREATE_LEVEL = "Successfully created level with id: {}";
    public static final String LOG_SUCCESS_UPDATE_LEVEL = "Successfully updated level with id: {}";
    public static final String LOG_SUCCESS_DELETE_LEVEL = "Successfully deleted level with id: {}";
    public static final String LOG_SUCCESS_RESTORE_LEVEL = "Successfully restored level with id: {}";

    // Log Messages - Failed
    public static final String LOG_FAILED_LEVEL_NOT_FOUND = "Level not found with id: {}";
    public static final String LOG_FAILED_RESTORE_LEVEL = "Cannot restore level with id: {} - not deleted";
}

