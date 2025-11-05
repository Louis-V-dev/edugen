package fpt.edugen_be.constant;

public class LevelConstant {

    private LevelConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/level";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";

    public static final String SWAGGER_TAG_NAME = "Quản lý mức độ";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý mức độ";

    public static final String MESSAGE_FAILED_LEVEL_NOT_FOUND = "Không tìm thấy mức độ";
    public static final String MESSAGE_FAILED_CREATE_LEVEL = "Tạo mức độ thất bại";
    public static final String MESSAGE_FAILED_UPDATE_LEVEL = "Cập nhật mức độ thất bại";
    public static final String MESSAGE_FAILED_DELETE_LEVEL = "Xóa mức độ thất bại";
    public static final String MESSAGE_FAILED_RESTORE_LEVEL = "Khôi phục mức độ thất bại";

    public static final String MESSAGE_SUCCESS_GET_ALL_LEVELS = "Lấy danh sách mức độ thành công";
    public static final String MESSAGE_SUCCESS_GET_LEVEL = "Lấy thông tin mức độ thành công";
    public static final String MESSAGE_SUCCESS_CREATE_LEVEL = "Tạo mức độ thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_LEVEL = "Cập nhật mức độ thành công";
    public static final String MESSAGE_SUCCESS_DELETE_LEVEL = "Xóa mức độ thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_LEVEL = "Khôi phục mức độ thành công";

    public static final String LOG_FAILED_LEVEL_NOT_FOUND = "Level not found: {}";
    public static final String LOG_FAILED_CREATE_LEVEL = "Failed to create level: {}";
    public static final String LOG_FAILED_UPDATE_LEVEL = "Failed to update level: {}";
    public static final String LOG_FAILED_DELETE_LEVEL = "Failed to delete level: {}";
    public static final String LOG_FAILED_RESTORE_LEVEL = "Failed to restore level: {}";

    public static final String LOG_INFO_SHOWING_LEVEL = "Showing level: {}";
    public static final String LOG_INFO_CREATING_LEVEL = "Creating level: {}";
    public static final String LOG_INFO_UPDATING_LEVEL = "Updating level: {}";
    public static final String LOG_INFO_DELETING_LEVEL = "Deleting level: {}";
    public static final String LOG_INFO_RESTORING_LEVEL = "Restoring level: {}";

    public static final String LOG_SUCCESS_CREATE_LEVEL = "Level created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_LEVEL = "Level updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_LEVEL = "Level deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_LEVEL = "Level restored successfully with ID: {}";
}

