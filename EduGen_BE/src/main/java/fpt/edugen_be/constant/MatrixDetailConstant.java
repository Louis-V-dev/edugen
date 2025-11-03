package fpt.edugen_be.constant;

public class MatrixDetailConstant {
    // API Paths
    public static final String API_BASE_PATH = "/api/matrix-details";
    public static final String RESTORE_PATH = "/{id}/restore";

    // Swagger
    public static final String SWAGGER_TAG_NAME = "Matrix Detail Management";
    public static final String SWAGGER_TAG_DESCRIPTION = "APIs quản lý chi tiết ma trận đề (Matrix Detail)";

    // Success Messages
    public static final String MESSAGE_SUCCESS_GET_ALL_MATRIX_DETAILS = "Lấy danh sách chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_GET_MATRIX_DETAIL = "Lấy thông tin chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_CREATE_MATRIX_DETAIL = "Tạo chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_MATRIX_DETAIL = "Cập nhật chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_DELETE_MATRIX_DETAIL = "Xóa chi tiết ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_MATRIX_DETAIL = "Khôi phục chi tiết ma trận đề thành công";

    // Error Messages
    public static final String MESSAGE_FAILED_INVALID_MATRIX_DETAIL_NOT_FOUND = "Không tìm thấy chi tiết ma trận đề";
    public static final String MESSAGE_FAILED_INVALID_MATRIX_DETAIL_NOT_DELETED = "Chi tiết ma trận đề chưa bị xóa";

    // Log Messages - Info
    public static final String LOG_INFO_SHOWING_MATRIX_DETAIL = "Showing matrix detail with id: {}";
    public static final String LOG_INFO_CREATING_MATRIX_DETAIL = "Creating new matrix detail for matrix id: {}";
    public static final String LOG_INFO_UPDATING_MATRIX_DETAIL = "Updating matrix detail with id: {}";
    public static final String LOG_INFO_DELETING_MATRIX_DETAIL = "Deleting matrix detail with id: {}";
    public static final String LOG_INFO_RESTORING_MATRIX_DETAIL = "Restoring matrix detail with id: {}";

    // Log Messages - Success
    public static final String LOG_SUCCESS_CREATE_MATRIX_DETAIL = "Successfully created matrix detail with id: {}";
    public static final String LOG_SUCCESS_UPDATE_MATRIX_DETAIL = "Successfully updated matrix detail with id: {}";
    public static final String LOG_SUCCESS_DELETE_MATRIX_DETAIL = "Successfully deleted matrix detail with id: {}";
    public static final String LOG_SUCCESS_RESTORE_MATRIX_DETAIL = "Successfully restored matrix detail with id: {}";

    // Log Messages - Failed
    public static final String LOG_FAILED_MATRIX_DETAIL_NOT_FOUND = "Matrix detail not found with id: {}";
    public static final String LOG_FAILED_RESTORE_MATRIX_DETAIL = "Cannot restore matrix detail with id: {} - not deleted";
}
