package fpt.edugen_be.constant;

public class TopicConstant {
    
    // API paths
    public static final String API_BASE_PATH = "/api/topics";
    public static final String RESTORE_PATH = "/{id}/restore";
    
    // Swagger
    public static final String SWAGGER_TAG_NAME = "Topic Management";
    public static final String SWAGGER_TAG_DESCRIPTION = "APIs for managing topics (Quản lý chủ đề)";
    
    // Success messages
    public static final String MESSAGE_SUCCESS_GET_ALL_TOPICS = "Lấy danh sách chủ đề thành công";
    public static final String MESSAGE_SUCCESS_GET_TOPIC = "Lấy thông tin chủ đề thành công";
    public static final String MESSAGE_SUCCESS_CREATE_TOPIC = "Tạo chủ đề thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_TOPIC = "Cập nhật chủ đề thành công";
    public static final String MESSAGE_SUCCESS_DELETE_TOPIC = "Xóa chủ đề thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_TOPIC = "Khôi phục chủ đề thành công";
    
    // Error messages
    public static final String MESSAGE_FAILED_TOPIC_NOT_FOUND = "Không tìm thấy chủ đề";
    public static final String MESSAGE_FAILED_INVALID_TOPIC_NOT_FOUND = "Không tìm thấy chủ đề";
    public static final String MESSAGE_FAILED_INVALID_TOPIC_ALREADY_EXISTS = "Chủ đề đã tồn tại";
    public static final String MESSAGE_FAILED_INVALID_TOPIC_NOT_DELETED = "Chủ đề chưa bị xóa";
    
    // Log messages
    public static final String LOG_INFO_SHOWING_TOPIC = "Đang hiển thị chủ đề với ID: {}";
    public static final String LOG_INFO_CREATING_TOPIC = "Đang tạo chủ đề mới: {}";
    public static final String LOG_INFO_UPDATING_TOPIC = "Đang cập nhật chủ đề với ID: {}";
    public static final String LOG_INFO_DELETING_TOPIC = "Đang xóa chủ đề với ID: {}";
    public static final String LOG_INFO_RESTORING_TOPIC = "Đang khôi phục chủ đề với ID: {}";
    public static final String LOG_SUCCESS_CREATE_TOPIC = "Tạo chủ đề thành công với ID: {}";
    public static final String LOG_SUCCESS_UPDATE_TOPIC = "Cập nhật chủ đề thành công với ID: {}";
    public static final String LOG_SUCCESS_DELETE_TOPIC = "Xóa chủ đề thành công với ID: {}";
    public static final String LOG_SUCCESS_RESTORE_TOPIC = "Khôi phục chủ đề thành công với ID: {}";
    public static final String LOG_FAILED_TOPIC_NOT_FOUND = "Không tìm thấy chủ đề với ID: {}";
    public static final String LOG_FAILED_CREATE_TOPIC = "Tạo chủ đề thất bại: {}";
    public static final String LOG_FAILED_UPDATE_TOPIC = "Cập nhật chủ đề thất bại: {}";
    public static final String LOG_FAILED_RESTORE_TOPIC = "Khôi phục chủ đề thất bại với ID: {}";
}

