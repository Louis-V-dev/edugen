package fpt.edugen_be.constant;

import java.math.BigDecimal;

public class WalletConstant {

    private WalletConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/wallet";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Quản lý Wallet";
    public static final String SWAGGER_TAG_DESCRIPTION = "API quản lý điểm và token AI";

    // Exchange Rate Constants
    // 10 points = 1 token
    public static final BigDecimal POINTS_REQUIRED_PER_EXCHANGE = BigDecimal.valueOf(10);
    public static final Integer TOKENS_RECEIVED_PER_100_POINTS = 10; // legacy, not used in new calc
    public static final BigDecimal TOKENS_PER_100_POINTS = BigDecimal.valueOf(10);    // legacy, not used in new calc

    // Points Earning Thresholds (Cách 4: Điểm theo mức độ)
    public static final BigDecimal THRESHOLD_NO_POINTS = BigDecimal.valueOf(50);      // Dưới 50 điểm: không tích điểm
    public static final BigDecimal THRESHOLD_LEVEL_1 = BigDecimal.valueOf(50);         // 50-70 điểm
    public static final BigDecimal THRESHOLD_LEVEL_2 = BigDecimal.valueOf(70);         // 70-85 điểm
    public static final BigDecimal THRESHOLD_LEVEL_3 = BigDecimal.valueOf(85);         // 85-100 điểm
    
    public static final BigDecimal POINTS_LEVEL_0 = BigDecimal.ZERO;                   // Dưới 50: 0 điểm
    public static final BigDecimal POINTS_LEVEL_1 = BigDecimal.valueOf(10);             // 50-70: 10 điểm
    public static final BigDecimal POINTS_LEVEL_2 = BigDecimal.valueOf(20);             // 70-85: 20 điểm
    public static final BigDecimal POINTS_LEVEL_3 = BigDecimal.valueOf(30);             // 85-100: 30 điểm

    // Failed Messages
    public static final String MESSAGE_FAILED_WALLET_NOT_FOUND = "Không tìm thấy thông tin wallet";
    public static final String MESSAGE_FAILED_INSUFFICIENT_POINTS = "Không đủ điểm. Bạn cần %s điểm nhưng chỉ có %s điểm";
    public static final String MESSAGE_FAILED_INSUFFICIENT_TOKENS = "Không đủ token AI. Bạn cần %d token nhưng chỉ có %d token";
    public static final String MESSAGE_FAILED_MINIMUM_POINTS_REQUIRED = "Số điểm phải tối thiểu %s để đổi được token";
    public static final String MESSAGE_FAILED_USER_NOT_FOUND = "User không tồn tại";
    public static final String MESSAGE_FAILED_CANNOT_CREATE_WALLET = "Không thể tạo wallet";

    // Success Messages
    public static final String MESSAGE_SUCCESS_GET_WALLET = "Lấy thông tin wallet thành công";
    public static final String MESSAGE_SUCCESS_EARN_POINTS = "Tích điểm thành công";
    public static final String MESSAGE_SUCCESS_EXCHANGE_POINTS = "Đổi điểm thành công";
    public static final String MESSAGE_SUCCESS_USE_TOKENS = "Sử dụng token thành công";
    public static final String MESSAGE_SUCCESS_GET_TRANSACTIONS = "Lấy lịch sử giao dịch thành công";
    public static final String MESSAGE_SUCCESS_CHECK_TOKENS = "Kiểm tra token thành công";
    public static final String MESSAGE_SUCCESS_INITIALIZE_WALLET = "Khởi tạo wallet thành công";
    public static final String MESSAGE_SUCCESS_GRANT_TOKENS = "Cấp token thành công";
    public static final String MESSAGE_SUCCESS_PURCHASE_TOKENS = "Mua token thành công";
    public static final String MESSAGE_FAILED_ONLY_STUDENT_CAN_EARN_POINTS = "Chỉ học sinh mới có thể tích điểm";
    public static final String MESSAGE_FAILED_ONLY_STUDENT_CAN_EXCHANGE = "Chỉ học sinh mới có thể đổi điểm lấy token";
    public static final String MESSAGE_FAILED_ONLY_TEACHER_CAN_PURCHASE = "Chỉ giáo viên mới có thể mua token";

    // Transaction Types
    public static final String TRANSACTION_TYPE_EARN_POINTS = "EARN_POINTS";
    public static final String TRANSACTION_TYPE_EXCHANGE_POINTS = "EXCHANGE_POINTS";
    public static final String TRANSACTION_TYPE_USE_TOKEN = "USE_TOKEN";
    public static final String TRANSACTION_TYPE_GRANT_TOKENS = "GRANT_TOKENS";
    public static final String TRANSACTION_TYPE_PURCHASE_TOKENS = "PURCHASE_TOKENS";

    // Default Descriptions
    public static final String DEFAULT_DESCRIPTION_EARN_POINTS = "Tích điểm từ làm bài thi";
    public static final String DEFAULT_DESCRIPTION_USE_TOKEN = "Sử dụng token AI";
    public static final String DESCRIPTION_EXCHANGE_FORMAT = "Đổi %s điểm lấy %d token AI";
    public static final String DESCRIPTION_EARN_POINTS_FORMAT = "Làm bài thi '%s' đạt %.2f điểm";
    public static final String DEFAULT_DESCRIPTION_GRANT_TOKENS = "Admin cấp token AI";
    public static final String DEFAULT_DESCRIPTION_PURCHASE_TOKENS = "Mua token AI";
    public static final String DESCRIPTION_PURCHASE_TOKENS_FORMAT = "Mua %d token AI";

    // Log Messages
    public static final String LOG_INFO_EARNED_POINTS = "User {} đã tích được {} điểm";
    public static final String LOG_INFO_EXCHANGED_POINTS = "User {} đã đổi {} điểm lấy {} token AI";
    public static final String LOG_INFO_USED_TOKENS = "User {} đã sử dụng {} token AI";
    public static final String LOG_INFO_INITIALIZED_WALLET = "Đã khởi tạo wallet cho user {}";
    public static final String LOG_INFO_WALLET_CREATED = "Đã tạo wallet cho user {} từ bài thi";
    public static final String LOG_INFO_NO_POINTS_EARNED = "Học sinh đạt {} điểm (dưới ngưỡng {}%), không tích điểm";
    
    public static final String LOG_ERROR_EARN_POINTS = "Lỗi khi tích điểm cho user: {}";
    public static final String LOG_ERROR_INITIALIZE_WALLET = "Lỗi khi khởi tạo wallet cho user: {}";
    public static final String LOG_WARN_INSUFFICIENT_TOKENS = "User {} không đủ token. Cần: {}, Có: {}";
}

