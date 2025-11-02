package fpt.edugen_be.constant;

public class SettingsConstant {

    private SettingsConstant() {
        throw new IllegalStateException("Utility class");
    }

    // API Paths
    public static final String RESOURCE_PATH = "/settings";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";

    // Swagger
    public static final String SWAGGER_TAG_NAME = "Quản lý cài đặt";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý cài đặt hệ thống";

    // =====================================
    // Messages
    // =====================================

    // Failed Messages
    public static final String MESSAGE_FAILED_SETTINGS_NOT_FOUND = "Không tìm thấy settings";
    public static final String MESSAGE_FAILED_CREATE_SETTINGS = "Tạo settings thất bại";
    public static final String MESSAGE_FAILED_UPDATE_SETTINGS = "Cập nhật settings thất bại";
    public static final String MESSAGE_FAILED_DELETE_SETTINGS = "Xóa settings thất bại";
    public static final String MESSAGE_FAILED_RESTORE_SETTINGS = "Khôi phục settings thất bại";

    // Success Messages
    public static final String MESSAGE_SUCCESS_GET_ALL_SETTINGS = "Lấy danh sách settings thành công";
    public static final String MESSAGE_SUCCESS_GET_SETTINGS = "Lấy thông tin settings thành công";
    public static final String MESSAGE_SUCCESS_CREATE_SETTINGS = "Tạo settings thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_SETTINGS = "Cập nhật settings thành công";
    public static final String MESSAGE_SUCCESS_DELETE_SETTINGS = "Xóa settings thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_SETTINGS = "Khôi phục settings thành công";

    // =====================================
    // Logs
    // =====================================

    // Failed Logs
    public static final String LOG_FAILED_SETTINGS_NOT_FOUND = "Settings not found: {}";
    public static final String LOG_FAILED_SETTINGS_NOT_FOUND_BY_KEY = "Settings not found with section key: {}";
    public static final String LOG_FAILED_CREATE_SETTINGS = "Failed to create settings: {}";
    public static final String LOG_FAILED_UPDATE_SETTINGS = "Failed to update settings: {}";
    public static final String LOG_FAILED_DELETE_SETTINGS = "Failed to delete settings: {}";
    public static final String LOG_FAILED_RESTORE_SETTINGS = "Failed to restore settings: {}";

    // Log Info (before operations)
    public static final String LOG_INFO_SHOWING_SETTINGS = "Showing settings: {}";
    public static final String LOG_INFO_SHOWING_SETTINGS_BY_KEY = "Showing settings with section key: {}";
    public static final String LOG_INFO_CREATING_SETTINGS = "Creating settings: {}";
    public static final String LOG_INFO_UPDATING_SETTINGS = "Updating settings: {}";
    public static final String LOG_INFO_DELETING_SETTINGS = "Deleting settings: {}";
    public static final String LOG_INFO_RESTORING_SETTINGS = "Restoring settings: {}";

    // Success Logs (after operations)
    public static final String LOG_SUCCESS_CREATE_SETTINGS = "Settings created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_SETTINGS = "Settings updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_SETTINGS = "Settings deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_SETTINGS = "Settings restored successfully with ID: {}";

    // =====================================
    // Validation Messages
    // =====================================
    public static final String MESSAGE_FAILED_INVALID_SETTINGS_NOT_FOUND = "Settings không tồn tại";
    public static final String MESSAGE_FAILED_INVALID_SETTINGS_NOT_DELETED = "Settings chưa được xóa";
    public static final String MESSAGE_FAILED_INVALID_SECTION_KEY_EXISTS = "Section key đã tồn tại";
    public static final String MESSAGE_FAILED_INVALID_UPDATE_DELETED = "Không thể cập nhật settings đã xóa";
}

