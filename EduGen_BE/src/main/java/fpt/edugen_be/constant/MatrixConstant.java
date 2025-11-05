package fpt.edugen_be.constant;

public class MatrixConstant {

    private MatrixConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/matrix";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";

    public static final String SWAGGER_TAG_NAME = "Quản lý ma trận đề";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý ma trận đề";

    public static final String MESSAGE_FAILED_MATRIX_NOT_FOUND = "Không tìm thấy ma trận đề";
    public static final String MESSAGE_FAILED_CREATE_MATRIX = "Tạo ma trận đề thất bại";
    public static final String MESSAGE_FAILED_UPDATE_MATRIX = "Cập nhật ma trận đề thất bại";
    public static final String MESSAGE_FAILED_DELETE_MATRIX = "Xóa ma trận đề thất bại";
    public static final String MESSAGE_FAILED_RESTORE_MATRIX = "Khôi phục ma trận đề thất bại";

    public static final String MESSAGE_SUCCESS_GET_ALL_MATRICES = "Lấy danh sách ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_GET_MATRIX = "Lấy thông tin ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_CREATE_MATRIX = "Tạo ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_MATRIX = "Cập nhật ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_DELETE_MATRIX = "Xóa ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_MATRIX = "Khôi phục ma trận đề thành công";

    public static final String LOG_FAILED_MATRIX_NOT_FOUND = "Matrix not found: {}";
    public static final String LOG_FAILED_CREATE_MATRIX = "Failed to create matrix: {}";
    public static final String LOG_FAILED_UPDATE_MATRIX = "Failed to update matrix: {}";
    public static final String LOG_FAILED_DELETE_MATRIX = "Failed to delete matrix: {}";
    public static final String LOG_FAILED_RESTORE_MATRIX = "Failed to restore matrix: {}";

    public static final String LOG_INFO_SHOWING_MATRIX = "Showing matrix: {}";
    public static final String LOG_INFO_CREATING_MATRIX = "Creating matrix: {}";
    public static final String LOG_INFO_UPDATING_MATRIX = "Updating matrix: {}";
    public static final String LOG_INFO_DELETING_MATRIX = "Deleting matrix: {}";
    public static final String LOG_INFO_RESTORING_MATRIX = "Restoring matrix: {}";

    public static final String LOG_SUCCESS_CREATE_MATRIX = "Matrix created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_MATRIX = "Matrix updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_MATRIX = "Matrix deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_MATRIX = "Matrix restored successfully with ID: {}";
}
