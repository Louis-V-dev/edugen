package fpt.edugen_be.constant;

public class AccountConstant {

    private AccountConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/accounts";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    
    public static final String TEACHERS_PATH = "/teachers";
    public static final String STUDENTS_PATH = "/students";
    
    public static final String SWAGGER_TAG_NAME = "Quản lý tài khoản";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý thông tin tài khoản";

    public static final String MESSAGE_FAILED_ACCOUNT_NOT_FOUND = "Tài khoản không tồn tại";
    public static final String MESSAGE_FAILED_ACCOUNT_DELETED = "Tài khoản đã bị xóa";
    public static final String MESSAGE_FAILED_CREATE_ACCOUNT = "Không thể tạo tài khoản";
    public static final String MESSAGE_FAILED_TEACHER_CANNOT_CREATE_NON_STUDENT = "Giáo viên chỉ có thể tạo tài khoản học sinh";
    public static final String MESSAGE_FAILED_STUDENT_CANNOT_CREATE_ACCOUNT = "Học sinh không có quyền tạo tài khoản";
    public static final String MESSAGE_FAILED_USERNAME_EXISTS = "Tên đăng nhập đã tồn tại";
    public static final String MESSAGE_FAILED_EMAIL_EXISTS = "Email đã tồn tại";
    
    public static final String MESSAGE_SUCCESS_GET_ALL_ACCOUNTS = "Lấy danh sách tài khoản thành công";
    public static final String MESSAGE_SUCCESS_GET_ACCOUNT = "Lấy thông tin tài khoản thành công";
    public static final String MESSAGE_SUCCESS_CREATE_ACCOUNT = "Tạo tài khoản thành công";
    public static final String MESSAGE_SUCCESS_UPDATE_ACCOUNT = "Cập nhật tài khoản thành công";
    public static final String MESSAGE_SUCCESS_DELETE_ACCOUNT = "Xóa tài khoản thành công";
    public static final String MESSAGE_SUCCESS_GET_ALL_TEACHERS = "Lấy danh sách giáo viên thành công";
    public static final String MESSAGE_SUCCESS_GET_ALL_STUDENTS = "Lấy danh sách học sinh thành công";
    public static final String MESSAGE_SUCCESS_CREATE_STUDENT = "Tạo tài khoản học sinh thành công";
    public static final String MESSAGE_SUCCESS_RESTORE_ACCOUNT = "Khôi phục tài khoản thành công";
    public static final String MESSAGE_FAILED_INVALID_ACCOUNT_NOT_DELETED = "Tài khoản chưa bị xóa, không thể khôi phục";

    public static final String LOG_INFO_FINDING_ACCOUNT_BY_ID = "Finding account by ID: {}";
    public static final String LOG_INFO_RESTORING_ACCOUNT = "Restoring account with ID: {}";
    public static final String LOG_FAILED_RESTORE_ACCOUNT = "Failed to restore account: {}";
    public static final String LOG_SUCCESS_RESTORE_ACCOUNT = "Account restored successfully with ID: {}";
    public static final String LOG_INFO_ATTEMPTING_CREATE_ACCOUNT = "Attempting to create account with username: {}";
    public static final String LOG_INFO_CURRENT_USER_ROLE = "Current user role: {}";
    public static final String LOG_INFO_REQUESTED_ROLE = "Requested role: {}";
    
    public static final String LOG_FAILED_ACCOUNT_NOT_FOUND = "Account not found with ID: {}";
    public static final String LOG_FAILED_ACCOUNT_DELETED = "Account has been deleted with ID: {}";
    public static final String LOG_FAILED_TEACHER_CREATE_NON_STUDENT = "Teacher attempted to create non-student account: {}";
    public static final String LOG_FAILED_STUDENT_CREATE_ACCOUNT = "Student attempted to create account";
    
    public static final String LOG_SUCCESS_ACCOUNT_FOUND = "Account found successfully with ID: {}";
    public static final String LOG_SUCCESS_ACCOUNT_CREATED = "Account created successfully";
}
