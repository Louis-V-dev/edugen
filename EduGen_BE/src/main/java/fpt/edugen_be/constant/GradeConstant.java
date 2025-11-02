package fpt.edugen_be.constant;

public class GradeConstant {

    private GradeConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/grade";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String RESTORE_PATH = "/{id}/restore";

    public static final String SWAGGER_TAG_NAME = "Quản lý khối lớp";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý khối lớp";

    // =====================================
    // Message
    // =====================================

    // Failed Message
    public static final String MESSAGE_FAILED_GRADE_NOT_FOUND = "Không tìm thấy khối lớp";
    public static final String MESSAGE_FAILED_CREATE_GRADE = "Tạo khối lớp thất bại";
    public static final String MESSAGE_FAILED_UPDATE_GRADE = "Cập nhật khối lớp thất bại";
    public static final String MESSAGE_FAILED_DELETE_GRADE = "Xóa khối lớp thất bại";
    public static final String MESSAGE_FAILED_RESTORE_GRADE = "Khôi phục khối lớp thất bại";
    public static final String MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND = "Khối lớp không tồn tại";
    public static final String MESSAGE_FAILED_INVALID_GRADE_NOT_DELETED = "Khối lớp chưa được xóa";

    // Success Message
    public static final String MESSAGE_SUCCESS_CREATE_GRADE = "Tạo khối lớp thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_GRADE = "Cập nhật khối lớp thành công";
    public static final String MESSAGE_SUCCESS_DELETE_GRADE = "Xóa khối lớp thành công";
    public static final String MESSAGE_SUCCESS_GET_GRADE = "Lấy thông tin khối lớp thành công";
    public static final String MESSAGE_SUCCESS_GET_ALL_GRADES = "Lấy danh sách khối lớp thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_GRADE = "Khôi phục khối lớp thành công";

    // =====================================
    // Log
    // =====================================

    // Failed Log
    public static final String LOG_FAILED_GRADE_NOT_FOUND = "Grade not found: {}";
    public static final String LOG_FAILED_CREATE_GRADE = "Failed to create grade: {}";
    public static final String LOG_FAILED_UPDATE_GRADE = "Failed to update grade: {}";
    public static final String LOG_FAILED_DELETE_GRADE = "Failed to delete grade: {}";
    public static final String LOG_FAILED_RESTORE_GRADE = "Failed to restore grade: {}";

    // Log Info
    public static final String LOG_INFO_SHOWING_GRADE = "Showing grade: {}";
    public static final String LOG_INFO_CREATING_GRADE = "Creating grade: {}";
    public static final String LOG_INFO_UPDATING_GRADE = "Updating grade: {}";
    public static final String LOG_INFO_DELETING_GRADE = "Deleting grade: {}";
    public static final String LOG_INFO_RESTORING_GRADE = "Restoring grade: {}";
    
    // Success Log
    public static final String LOG_SUCCESS_CREATE_GRADE = "Grade created successfully with ID: {}";
    public static final String LOG_SUCCESS_UPDATE_GRADE = "Grade updated successfully with ID: {}";
    public static final String LOG_SUCCESS_DELETE_GRADE = "Grade deleted successfully with ID: {}";
    public static final String LOG_SUCCESS_RESTORE_GRADE = "Grade restored successfully with ID: {}";
}

