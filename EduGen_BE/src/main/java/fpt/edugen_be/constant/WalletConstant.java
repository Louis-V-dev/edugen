package fpt.edugen_be.constant;

public class WalletConstant {

    private WalletConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/wallet";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Quản lý Wallet";
    public static final String SWAGGER_TAG_DESCRIPTION = "API quản lý token AI";


    // Failed Messages
    public static final String MESSAGE_FAILED_WALLET_NOT_FOUND = "Không tìm thấy thông tin wallet";
    public static final String MESSAGE_FAILED_INSUFFICIENT_TOKENS = "Không đủ token AI. Bạn cần %d token nhưng chỉ có %d token";
    public static final String MESSAGE_FAILED_USER_NOT_FOUND = "User không tồn tại";
    public static final String MESSAGE_FAILED_CANNOT_CREATE_WALLET = "Không thể tạo wallet";

    // Success Messages
    public static final String MESSAGE_SUCCESS_GET_WALLET = "Lấy thông tin wallet thành công";
    public static final String MESSAGE_SUCCESS_USE_TOKENS = "Sử dụng token thành công";
    public static final String MESSAGE_SUCCESS_GET_TRANSACTIONS = "Lấy lịch sử giao dịch thành công";
    public static final String MESSAGE_SUCCESS_CHECK_TOKENS = "Kiểm tra token thành công";
    public static final String MESSAGE_SUCCESS_INITIALIZE_WALLET = "Khởi tạo wallet thành công";
    public static final String MESSAGE_SUCCESS_GRANT_TOKENS = "Cấp token thành công";
    public static final String MESSAGE_SUCCESS_PURCHASE_TOKENS = "Mua token thành công";
    public static final String MESSAGE_FAILED_ONLY_TEACHER_CAN_PURCHASE = "Chỉ giáo viên mới có thể mua token";

    // Transaction Types
    public static final String TRANSACTION_TYPE_EARN_POINTS = "EARN_POINTS";
    public static final String TRANSACTION_TYPE_EXCHANGE_POINTS = "EXCHANGE_POINTS";
    public static final String TRANSACTION_TYPE_USE_TOKEN = "USE_TOKEN";
    public static final String TRANSACTION_TYPE_GRANT_TOKENS = "GRANT_TOKENS";
    public static final String TRANSACTION_TYPE_PURCHASE_TOKENS = "PURCHASE_TOKENS";

    // Default Descriptions
    public static final String DEFAULT_DESCRIPTION_USE_TOKEN = "Sử dụng token AI";
    public static final String DEFAULT_DESCRIPTION_GRANT_TOKENS = "Admin cấp token AI";
    public static final String DEFAULT_DESCRIPTION_PURCHASE_TOKENS = "Mua token AI";
    public static final String DESCRIPTION_PURCHASE_TOKENS_FORMAT = "Mua %d token AI";

    // Log Messages
    public static final String LOG_INFO_USED_TOKENS = "User {} đã sử dụng {} token AI";
    public static final String LOG_INFO_INITIALIZED_WALLET = "Đã khởi tạo wallet cho user {}";
    public static final String LOG_ERROR_INITIALIZE_WALLET = "Lỗi khi khởi tạo wallet cho user: {}";
    public static final String LOG_WARN_INSUFFICIENT_TOKENS = "User {} không đủ token. Cần: {}, Có: {}";

    // Token Pricing (Option 2: 1,500 VNĐ/token)
    public static final int TOKEN_PRICE_VND = 1500; // Giá 1 token = 1,500 VNĐ
}

