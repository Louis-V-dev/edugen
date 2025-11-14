package fpt.edugen_be.constant;

public final class PassageConstant {

    private PassageConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/passages";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";

    public static final String SWAGGER_TAG_NAME = "Passage";
    public static final String SWAGGER_TAG_DESCRIPTION = "Quản lý đoạn văn đọc hiểu";

    public static final String MESSAGE_SUCCESS_GET_ALL = "Lấy danh sách đoạn văn thành công";
    public static final String MESSAGE_SUCCESS_GET = "Lấy thông tin đoạn văn thành công";
    public static final String MESSAGE_SUCCESS_CREATE = "Tạo đoạn văn thành công";
    public static final String MESSAGE_SUCCESS_UPDATE = "Cập nhật đoạn văn thành công";
    public static final String MESSAGE_SUCCESS_DELETE = "Xóa đoạn văn thành công";
    public static final String MESSAGE_SUCCESS_RESTORE = "Khôi phục đoạn văn thành công";

    public static final String MESSAGE_FAILED_NOT_FOUND = "Không tìm thấy đoạn văn";
}

