package fpt.edugen_be.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class VNPayConfig {

    @Value("${payment.vnpay.tmn-code}")
    private String tmnCode;

    @Value("${payment.vnpay.hash-secret}")
    private String hashSecret;

    @Value("${payment.vnpay.url}")
    private String payUrl;

    @Value("${payment.vnpay.return-url}")
    private String returnUrlTemplate;

    @Value("${spring.application.url:http://localhost:8080}")
    private String baseUrl;

    @Value("${payment.vnpay.version:2.1.0}")
    private String version;

    @Value("${payment.vnpay.command:pay}")
    private String command;

    @Value("${payment.vnpay.order-type:other}")
    private String orderType;

    @Value("${payment.vnpay.curr-code:VND}")
    private String currCode;

    @Value("${payment.vnpay.locale:vn}")
    private String locale;

    @Value("${payment.vnpay.timezone:Etc/GMT+7}")
    private String timezone;

    @Value("${payment.vnpay.default-ip:127.0.0.1}")
    private String defaultIp;

    @Value("${payment.vnpay.success-response-code:00}")
    private String successResponseCode;

    @Value("${payment.vnpay.error-messages.create-payment-url:Lỗi khi tạo URL thanh toán VNPay}")
    private String errorCreatePaymentUrl;

    @Value("${payment.vnpay.error-messages.create-hash:Không thể tạo hash}")
    private String errorCreateHash;

    @Value("${payment.vnpay.error-messages.create-signature:Lỗi khi tạo chữ ký HMAC-SHA512}")
    private String errorCreateSignature;

    public String getTmnCode() {
        return tmnCode;
    }

    public String getHashSecret() {
        return hashSecret;
    }

    public String getPayUrl() {
        return payUrl;
    }

    public String getVersion() {
        return version;
    }

    public String getCommand() {
        return command;
    }

    public String getOrderType() {
        return orderType;
    }

    public String getCurrCode() {
        return currCode;
    }

    public String getLocale() {
        return locale;
    }

    public String getTimezone() {
        return timezone;
    }

    public String getDefaultIp() {
        return defaultIp;
    }

    public String getSuccessResponseCode() {
        return successResponseCode;
    }

    public String getErrorCreatePaymentUrl() {
        return errorCreatePaymentUrl;
    }

    public String getErrorCreateHash() {
        return errorCreateHash;
    }

    public String getErrorCreateSignature() {
        return errorCreateSignature;
    }

    /**
     * Build return URL từ baseUrl (giống Google OAuth pattern)
     */
    public String getReturnUrl() {
        // Replace {baseUrl} với actual baseUrl từ config
        if (returnUrlTemplate.contains("{baseUrl}")) {
            return returnUrlTemplate.replace("{baseUrl}", baseUrl);
        }
        return returnUrlTemplate;
    }
}
