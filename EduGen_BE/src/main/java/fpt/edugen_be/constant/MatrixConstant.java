package fpt.edugen_be.constant;

public class MatrixConstant {
    // API Paths
    public static final String API_BASE_PATH = "/api/matrices";
    public static final String RESTORE_PATH = "/{id}/restore";

    // Swagger
    public static final String SWAGGER_TAG_NAME = "Matrix Management";
    public static final String SWAGGER_TAG_DESCRIPTION = "APIs quản lý ma trận đề (Matrix)";

    // Success Messages
    public static final String MESSAGE_SUCCESS_GET_ALL_MATRICES = "Lấy danh sách ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_GET_MATRIX = "Lấy thông tin ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_CREATE_MATRIX = "Tạo ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_MATRIX = "Cập nhật ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_DELETE_MATRIX = "Xóa ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_MATRIX = "Khôi phục ma trận đề thành công";

    // Error Messages
    public static final String MESSAGE_FAILED_INVALID_MATRIX_NOT_FOUND = "Không tìm thấy ma trận đề";
    public static final String MESSAGE_FAILED_INVALID_MATRIX_NOT_DELETED = "Ma trận đề chưa bị xóa";

    // Log Messages - Info
    public static final String LOG_INFO_SHOWING_MATRIX = "Showing matrix with id: {}";
    public static final String LOG_INFO_CREATING_MATRIX = "Creating new matrix: {}";
    public static final String LOG_INFO_UPDATING_MATRIX = "Updating matrix with id: {}";
    public static final String LOG_INFO_DELETING_MATRIX = "Deleting matrix with id: {}";
    public static final String LOG_INFO_RESTORING_MATRIX = "Restoring matrix with id: {}";

    // Log Messages - Success
    public static final String LOG_SUCCESS_CREATE_MATRIX = "Successfully created matrix with id: {}";
    public static final String LOG_SUCCESS_UPDATE_MATRIX = "Successfully updated matrix with id: {}";
    public static final String LOG_SUCCESS_DELETE_MATRIX = "Successfully deleted matrix with id: {}";
    public static final String LOG_SUCCESS_RESTORE_MATRIX = "Successfully restored matrix with id: {}";

    // Log Messages - Failed
    public static final String LOG_FAILED_MATRIX_NOT_FOUND = "Matrix not found with id: {}";
    public static final String LOG_FAILED_RESTORE_MATRIX = "Cannot restore matrix with id: {} - not deleted";
}
