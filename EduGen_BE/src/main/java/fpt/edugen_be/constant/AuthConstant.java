package fpt.edugen_be.constant;

public class AuthConstant {

    private AuthConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/auth";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Xác thực người dùng";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để xác thực người dùng";

    // Failed Message
    public static final String MESSAGE_FAILED_LOGIN = "Đăng nhập thất bại";
    public static final String MESSAGE_FAILED_INVALID_CREDENTIALS = "Tên đăng nhập hoặc mật khẩu không đúng";
    public static final String MESSAGE_FAILED_REGISTER = "Đăng ký thất bại";
    public static final String MESSAGE_FAILED_USERNAME_EXISTS = "Tên đăng nhập đã tồn tại";
    public static final String MESSAGE_FAILED_EMAIL_EXISTS = "Email đã tồn tại";
    public static final String MESSAGE_FAILED_LOGOUT = "Đăng xuất thất bại";
    public static final String MESSAGE_FAILED_INVALID_TOKEN = "Token không hợp lệ";
    public static final String MESSAGE_FAILED_INVALID_REFRESH_TOKEN = "Invalid refresh token";

    // Success Message
    public static final String MESSAGE_SUCCESS_LOGIN = "Đăng nhập thành công";
    public static final String MESSAGE_SUCCESS_REGISTER = "Đăng ký thành công";
    public static final String MESSAGE_SUCCESS_LOGOUT = "Đăng xuất thành công";
    public static final String MESSAGE_SUCCESS_REFRESH_TOKEN = "Token refreshed successfully";

    // Failed Log
    public static final String LOG_FAILED_LOGIN = "Login failed for username: {}, error: {}";
    public static final String LOG_FAILED_BAD_CREDENTIALS = "Bad credentials for username: {}";
    public static final String LOG_FAILED_REGISTER = "Register failed for username: {}, error: {}";
    public static final String LOG_FAILED_USERNAME_EXISTS = "Username already exists: {}";
    public static final String LOG_FAILED_EMAIL_EXISTS = "Email already exists: {}";
    public static final String LOG_FAILED_INVALID_TOKEN = "Invalid token provided for logout: {}";

    // Log Info
    public static final String LOG_INFO_ATTEMPTING_LOGIN = "Attempting login for username: {}";
    public static final String LOG_INFO_ATTEMPTING_REGISTER = "Attempting register for username: {}";
    public static final String LOG_INFO_AUTHENTICATION_SUCCESS = "Authentication successful for username: {}";
    public static final String LOG_INFO_TOKEN_GENERATED = "Token generated successfully for username: {}";
    public static final String LOG_INFO_USER_ROLE = "User role: {}";

    // Success Log
    public static final String LOG_SUCCESS_LOGIN = "User logged in successfully: {}";
    public static final String LOG_SUCCESS_REGISTER = "User registered successfully: {}";
    public static final String LOG_SUCCESS_ACCOUNT_CREATED = "Account created successfully with ID: {}";
    public static final String LOG_SUCCESS_LOGOUT = "User logged out successfully: {}";
    public static final String LOG_SUCCESS_REFRESH_TOKEN = "Token refreshed successfully for user: {}";

    // Log Info
    public static final String LOG_INFO_ATTEMPTING_LOGOUT = "Attempting logout for username: {}";
    public static final String LOG_INFO_ATTEMPTING_REFRESH = "Attempting to refresh token";

    // JWT Token Constants
    public static final String JWT_CLAIM_TYPE = "type";
    public static final String JWT_CLAIM_ROLE = "role";
    public static final String JWT_TOKEN_TYPE_REFRESH = "refresh";
    public static final String LOG_ERROR_INVALID_TOKEN = "Invalid token: {}";
    public static final String LOG_ERROR_INVALID_REFRESH_TOKEN = "Invalid refresh token: {}";
}

