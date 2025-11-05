package fpt.edugen_be.constant;

public class MatrixDetailConstant {

    private MatrixDetailConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/matrix-detail";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";

    public static final String SWAGGER_TAG_NAME = "Quản lý chi tiết ma trận đề";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý chi tiết ma trận đề";

    public static final String MESSAGE_FAILED_MATRIX_DETAIL_NOT_FOUND = "Không tìm thấy chi tiết ma trận đề";
    public static final String MESSAGE_FAILED_CREATE_MATRIX_DETAIL = "Tạo chi tiết ma trận đề thất bại";
    public static final String MESSAGE_FAILED_UPDATE_MATRIX_DETAIL = "Cập nhật chi tiết ma trận đề thất bại";
    public static final String MESSAGE_FAILED_DELETE_MATRIX_DETAIL = "Xóa chi tiết ma trận đề thất bại";
    public static final String MESSAGE_FAILED_RESTORE_MATRIX_DETAIL = "Khôi phục chi tiết ma trận đề thất bại";

    public static final String MESSAGE_SUCCESS_GET_ALL_MATRIX_DETAILS = "Lấy danh sách chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_GET_MATRIX_DETAIL = "Lấy thông tin chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_CREATE_MATRIX_DETAIL = "Tạo chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_MATRIX_DETAIL = "Cập nhật chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_DELETE_MATRIX_DETAIL = "Xóa chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_MATRIX_DETAIL = "Khôi phục chi tiết ma trận đề thành công";

    public static final String LOG_FAILED_MATRIX_DETAIL_NOT_FOUND = "MatrixDetail not found: {}";
    public static final String LOG_FAILED_CREATE_MATRIX_DETAIL = "Failed to create matrix detail: {}";
    public static final String LOG_FAILED_UPDATE_MATRIX_DETAIL = "Failed to update matrix detail: {}";
    public static final String LOG_FAILED_DELETE_MATRIX_DETAIL = "Failed to delete matrix detail: {}";
    public static final String LOG_FAILED_RESTORE_MATRIX_DETAIL = "Failed to restore matrix detail: {}";

    public static final String LOG_INFO_SHOWING_MATRIX_DETAIL = "Showing matrix detail: {}";
    public static final String LOG_INFO_CREATING_MATRIX_DETAIL = "Creating matrix detail: {}";
    public static final String LOG_INFO_UPDATING_MATRIX_DETAIL = "Updating matrix detail: {}";
    public static final String LOG_INFO_DELETING_MATRIX_DETAIL = "Deleting matrix detail: {}";
    public static final String LOG_INFO_RESTORING_MATRIX_DETAIL = "Restoring matrix detail: {}";

    public static final String LOG_SUCCESS_CREATE_MATRIX_DETAIL = "MatrixDetail created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_MATRIX_DETAIL = "MatrixDetail updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_MATRIX_DETAIL = "MatrixDetail deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_MATRIX_DETAIL = "MatrixDetail restored successfully with ID: {}";
}
