package fpt.edugen_be.constant;

public class RoleConstant {

    private RoleConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/roles";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    // Failed Message
    public static final String MESSAGE_FAILED_STUDENT_ROLE_NOT_FOUND = "Vai trò học sinh không tồn tại trong hệ thống";
    public static final String MESSAGE_FAILED_ROLE_NOT_FOUND = "Vai trò '%s' không tồn tại trong hệ thống";

    // Failed Log
    public static final String LOG_FAILED_STUDENT_ROLE_NOT_FOUND = "STUDENT role not found in database";
}

