package fpt.edugen_be.constant;

public class ClassroomConstant {

    private ClassroomConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/classrooms";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
    public static final String TEACHER_PATH = "/teacher";
    public static final String STUDENT_PATH = "/student";
    public static final String SEARCH_PATH = "/search";
    public static final String JOIN_PATH = "/{id}/join";
    public static final String STUDENT_MANAGE_PATH = "/{id}/students";
    public static final String STUDENT_REMOVE_PATH = "/{id}/students/{studentId}";

    public static final String SWAGGER_TAG_NAME = "Quản lý lớp học";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để giáo viên quản lý lớp học và học sinh tham gia";

    public static final String MESSAGE_SUCCESS_CREATE = "Tạo lớp học thành công";
    public static final String MESSAGE_SUCCESS_UPDATE = "Cập nhật lớp học thành công";
    public static final String MESSAGE_SUCCESS_DELETE = "Xóa lớp học thành công";
    public static final String MESSAGE_SUCCESS_GET = "Lấy thông tin lớp học thành công";
    public static final String MESSAGE_SUCCESS_GET_TEACHER = "Lấy danh sách lớp học của giáo viên thành công";
    public static final String MESSAGE_SUCCESS_GET_STUDENT = "Lấy danh sách lớp học của học sinh thành công";
    public static final String MESSAGE_SUCCESS_JOIN = "Tham gia lớp học thành công";
    public static final String MESSAGE_SUCCESS_ADD_STUDENT = "Thêm học sinh vào lớp thành công";
    public static final String MESSAGE_SUCCESS_REMOVE_STUDENT = "Đã xóa học sinh khỏi lớp";

    public static final String MESSAGE_FAILED_NOT_FOUND = "Không tìm thấy lớp học";
    public static final String MESSAGE_FAILED_UNAUTHORIZED = "Bạn không có quyền truy cập lớp học này";
    public static final String MESSAGE_FAILED_WRONG_PASSWORD = "Mật khẩu lớp học không chính xác";
    public static final String MESSAGE_FAILED_MAX_STUDENTS = "Lớp học đã đạt số lượng học sinh tối đa";
    public static final String MESSAGE_FAILED_STUDENT_NOT_FOUND = "Không tìm thấy học sinh trong lớp học";
    public static final String MESSAGE_FAILED_STUDENT_EMAIL_NOT_FOUND = "Không tìm thấy học sinh với email cung cấp";
}

