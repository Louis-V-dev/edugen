package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.config.VNPayConfig;
import fpt.edugen_be.dto.request.CreatePaymentRequest;
import fpt.edugen_be.dto.response.PaymentUrlResponse;
import fpt.edugen_be.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class VNPayServiceImpl implements VNPayService {

    private final VNPayConfig vnPayConfig;

    @Override
    public PaymentUrlResponse createPaymentUrl(CreatePaymentRequest request) {
        try {
            String orderInfo = request.getOrderInfo() != null
                    ? request.getOrderInfo()
                    : String.format("Mua %d token AI - EduGen", request.getTokens());

            String version = vnPayConfig.getVersion();
            String command = vnPayConfig.getCommand();
            String orderType = vnPayConfig.getOrderType();

            long amount = request.getAmount().multiply(java.math.BigDecimal.valueOf(100)).longValue();

            String transactionReference = request.getOrderCode();
            if (transactionReference == null || transactionReference.isEmpty()) {
                transactionReference = getRandomNumber(8);
            }

            String clientIpAddress = request.getIpAddress() != null && !request.getIpAddress().isEmpty()
                    ? request.getIpAddress()
                    : vnPayConfig.getDefaultIp();
            String tmnCode = vnPayConfig.getTmnCode();
            String returnUrl = vnPayConfig.getReturnUrl();

            Map<String, String> params = new HashMap<>();
            params.put("vnp_Version", version);
            params.put("vnp_Command", command);
            params.put("vnp_TmnCode", tmnCode);
            params.put("vnp_Amount", String.valueOf(amount));
            params.put("vnp_CurrCode", vnPayConfig.getCurrCode());
            params.put("vnp_TxnRef", transactionReference);
            params.put("vnp_OrderInfo", orderInfo);
            params.put("vnp_OrderType", orderType);
            params.put("vnp_Locale", vnPayConfig.getLocale());
            params.put("vnp_ReturnUrl", returnUrl);

            Calendar cld = Calendar.getInstance(TimeZone.getTimeZone(vnPayConfig.getTimezone()));
            SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
            String vnp_CreateDate = formatter.format(cld.getTime());

            params.put("vnp_CreateDate", vnp_CreateDate);
            params.put("vnp_IpAddr", clientIpAddress);

            List<String> sortedKeys = new ArrayList<>(params.keySet());
            Collections.sort(sortedKeys);

            StringBuilder queryData = new StringBuilder();
            StringBuilder hashData = new StringBuilder();

            for (String key : sortedKeys) {
                String value = params.get(key);
                if (value != null && !value.isEmpty()) {
                    String encodedValue = URLEncoder.encode(value, StandardCharsets.US_ASCII);
                    if (!hashData.isEmpty()) {
                        hashData.append("&");
                    }
                    hashData.append(key).append("=").append(encodedValue);

                    if (!queryData.isEmpty()) {
                        queryData.append("&");
                    }
                    queryData.append(key).append("=").append(encodedValue);
                }
            }

            String secureHash = hmacSHA512(vnPayConfig.getHashSecret(), hashData.toString());
            queryData.append("&vnp_SecureHash=").append(secureHash);
            String paymentUrl = vnPayConfig.getPayUrl() + "?" + queryData.toString();

            log.info("Created VNPay payment URL: transactionReference={}, amount={}, tokens={}",
                    transactionReference, request.getAmount(), request.getTokens());

            return PaymentUrlResponse.builder()
                    .paymentUrl(paymentUrl)
                    .orderCode(transactionReference)
                    .build();

        } catch (Exception e) {
            log.error("Error creating payment URL: {}", e.getMessage(), e);
            throw new RuntimeException(vnPayConfig.getErrorCreatePaymentUrl(), e);
        }
    }

    @Override
    public boolean verifyPayment(Map<String, String> params, String vnpSecureHash) {
        try {
            Map<String, String> fieldsToHash = new HashMap<>(params);
            fieldsToHash.remove("vnp_SecureHash");
            fieldsToHash.remove("vnp_SecureHashType");

            String calculatedHash = hashAllFields(fieldsToHash);
            boolean isValid = calculatedHash.equalsIgnoreCase(vnpSecureHash);

            if (!isValid) {
                log.warn("Hash verification failed. Expected: {}, Got: {}", calculatedHash, vnpSecureHash);
                return false;
            }

            String vnpResponseCode = params.get("vnp_ResponseCode");
            boolean isSuccess = vnPayConfig.getSuccessResponseCode().equals(vnpResponseCode);

            if (isSuccess) {
                log.info("Payment verification successful: transactionReference={}", params.get("vnp_TxnRef"));
            } else {
                log.warn("Payment verification failed: transactionReference={}, responseCode={}",
                        params.get("vnp_TxnRef"), vnpResponseCode);
            }

            return isSuccess;
        } catch (Exception e) {
            log.error("Error verifying payment: {}", e.getMessage(), e);
            return false;
        }
    }

    @Override
    public String hashAllFields(Map<String, String> fields) {
        try {
            List<String> fieldNames = new ArrayList<>(fields.keySet());
            Collections.sort(fieldNames);

            StringBuilder hashData = new StringBuilder();
            for (String fieldName : fieldNames) {
                String fieldValue = fields.get(fieldName);
                if (fieldValue != null && !fieldValue.isEmpty()) {
                    String encodedValue = URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII);
                    if (!hashData.isEmpty()) {
                        hashData.append("&");
                    }
                    hashData.append(fieldName).append("=").append(encodedValue);
                }
            }

            return hmacSHA512(vnPayConfig.getHashSecret(), hashData.toString());
        } catch (Exception e) {
            log.error("Error hashing fields: {}", e.getMessage(), e);
            throw new RuntimeException(vnPayConfig.getErrorCreateHash(), e);
        }
    }

    public String getIpAddress(String ipAddress) {
        if (ipAddress != null && !ipAddress.isEmpty()) {
            return ipAddress;
        }
        return vnPayConfig.getDefaultIp();
    }

    public String getIpAddress(HttpServletRequest request) {
        String ipAddress;
        try {
            ipAddress = request.getHeader("X-FORWARDED-FOR");
            if (ipAddress == null || ipAddress.isEmpty()) {
                ipAddress = request.getHeader("X-REAL-IP");
            }
            if (ipAddress == null || ipAddress.isEmpty()) {
                ipAddress = request.getRemoteAddr();
            }
        } catch (Exception e) {
            log.warn("Cannot get IP address: {}", e.getMessage());
            ipAddress = vnPayConfig.getDefaultIp();
        }
        return ipAddress;
    }

    public String getRandomNumber(int len) {
        Random rnd = new Random();
        String chars = "0123456789";
        StringBuilder sb = new StringBuilder(len);
        for (int i = 0; i < len; i++) {
            sb.append(chars.charAt(rnd.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private String hmacSHA512(String key, String data) {
        try {
            SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(secretKey);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));

            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append("0");
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            log.error("Error creating HMAC SHA512: {}", e.getMessage(), e);
            throw new RuntimeException(vnPayConfig.getErrorCreateSignature(), e);
        }
    }
}
