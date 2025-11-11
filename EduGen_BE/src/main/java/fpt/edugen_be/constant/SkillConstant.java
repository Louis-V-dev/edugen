package fpt.edugen_be.constant;

public class SkillConstant {
    
    // API paths
    public static final String API_BASE_PATH = "/api/skills";
    public static final String RESTORE_PATH = "/{id}/restore";
    
    // Swagger
    public static final String SWAGGER_TAG_NAME = "Skill Management";
    public static final String SWAGGER_TAG_DESCRIPTION = "APIs for managing skills (Quản lý kĩ năng)";
    
    // Success messages
    public static final String MESSAGE_SUCCESS_GET_ALL_SKILLS = "Lấy danh sách kĩ năng thành công";
    public static final String MESSAGE_SUCCESS_GET_SKILL = "Lấy thông tin kĩ năng thành công";
    public static final String MESSAGE_SUCCESS_CREATE_SKILL = "Tạo kĩ năng thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_SKILL = "Cập nhật kĩ năng thành công";
    public static final String MESSAGE_SUCCESS_DELETE_SKILL = "Xóa kĩ năng thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_SKILL = "Khôi phục kĩ năng thành công";
    
    // Error messages
    public static final String MESSAGE_FAILED_INVALID_SKILL_NOT_FOUND = "Không tìm thấy kĩ năng";
    public static final String MESSAGE_FAILED_INVALID_SKILL_ALREADY_EXISTS = "Kĩ năng đã tồn tại";
    public static final String MESSAGE_FAILED_INVALID_SKILL_NOT_DELETED = "Kĩ năng chưa bị xóa";
    
    // Log messages
    public static final String LOG_INFO_SHOWING_SKILL = "Đang hiển thị kĩ năng với ID: {}";
    public static final String LOG_INFO_CREATING_SKILL = "Đang tạo kĩ năng mới: {}";
    public static final String LOG_INFO_UPDATING_SKILL = "Đang cập nhật kĩ năng với ID: {}";
    public static final String LOG_INFO_DELETING_SKILL = "Đang xóa kĩ năng với ID: {}";
    public static final String LOG_INFO_RESTORING_SKILL = "Đang khôi phục kĩ năng với ID: {}";
    public static final String LOG_SUCCESS_CREATE_SKILL = "Tạo kĩ năng thành công với ID: {}";
    public static final String LOG_SUCCESS_UPDATE_SKILL = "Cập nhật kĩ năng thành công với ID: {}";
    public static final String LOG_SUCCESS_DELETE_SKILL = "Xóa kĩ năng thành công với ID: {}";
    public static final String LOG_SUCCESS_RESTORE_SKILL = "Khôi phục kĩ năng thành công với ID: {}";
    public static final String LOG_FAILED_SKILL_NOT_FOUND = "Không tìm thấy kĩ năng với ID: {}";
    public static final String LOG_FAILED_CREATE_SKILL = "Tạo kĩ năng thất bại: {}";
    public static final String LOG_FAILED_UPDATE_SKILL = "Cập nhật kĩ năng thất bại: {}";
    public static final String LOG_FAILED_RESTORE_SKILL = "Khôi phục kĩ năng thất bại với ID: {}";
}


