package fpt.edugen_be.constant;

public class MatrixConstant {
    // API Paths
    public static final String API_BASE_PATH = "/api/matrices";
    public static final String RESTORE_PATH = "/{id}/restore";

    // Swagger
    public static final String SWAGGER_TAG_NAME = "Matrix Management";
    public static final String SWAGGER_TAG_DESCRIPTION = "APIs quản lý ma trận đề (Matrix)";

    // Messages
    public static final String MESSAGE_SUCCESS_GET_ALL_MATRICES = "Lấy danh sách ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_GET_MATRIX = "Lấy thông tin ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_CREATE_MATRIX = "Tạo ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_MATRIX = "Cập nhật ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_DELETE_MATRIX = "Xóa ma trận đề thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_MATRIX = "Khôi phục ma trận đề thành công";
}
