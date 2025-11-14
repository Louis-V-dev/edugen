package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.WalletConstant;
import fpt.edugen_be.dto.request.CreatePaymentRequest;
import fpt.edugen_be.dto.request.GrantTokensRequest;
import fpt.edugen_be.dto.response.PaymentUrlResponse;
import fpt.edugen_be.dto.response.UserWalletResponse;
import fpt.edugen_be.dto.response.WalletTransactionResponse;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.service.PaymentOrderService;
import fpt.edugen_be.service.VNPayService;
import fpt.edugen_be.service.WalletService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@Tag(name = WalletConstant.SWAGGER_TAG_NAME, description = WalletConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(WalletConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;
    private final PaymentOrderService paymentOrderService;
    private final VNPayService vnPayService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin wallet của user hiện tại (chỉ dành cho giáo viên và admin)")
    public ResponseEntity<ApiResponse<UserWalletResponse>> getMyWallet(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Long userId = userDetails.getAccount().getId();
        UserWalletResponse response = walletService.getWallet(userId);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_WALLET, response));
    }

    @GetMapping("/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin wallet của user (Admin/Teacher)")
    public ResponseEntity<ApiResponse<UserWalletResponse>> getUserWallet(@PathVariable Long userId) {
        UserWalletResponse response = walletService.getWallet(userId);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_WALLET, response));
    }


    @GetMapping("/me/transactions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy lịch sử giao dịch của user hiện tại (chỉ dành cho giáo viên và admin)")
    public ResponseEntity<ApiResponse<PageResponse<WalletTransactionResponse>>> getMyTransactionHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Long userId = userDetails.getAccount().getId();
        PageResponse<WalletTransactionResponse> pageResponse = walletService.getTransactionHistory(userId, page, size);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_TRANSACTIONS, pageResponse));
    }

    @GetMapping("/{userId}/transactions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy lịch sử giao dịch của user (Admin/Teacher)")
    public ResponseEntity<ApiResponse<PageResponse<WalletTransactionResponse>>> getUserTransactionHistory(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageResponse<WalletTransactionResponse> pageResponse = walletService.getTransactionHistory(userId, page, size);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_TRANSACTIONS, pageResponse));
    }


    @GetMapping("/{userId}/check-tokens")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Admin/Teacher: Kiểm tra token của user theo userId")
    public ResponseEntity<ApiResponse<Boolean>> checkTokensForUser(
            @PathVariable Long userId,
            @RequestParam Integer requiredTokens) {
        boolean hasEnough = walletService.hasEnoughTokens(userId, requiredTokens);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_CHECK_TOKENS, hasEnough));
    }

    @PostMapping("/admin/{userId}/grant-tokens")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: Cấp token AI cho user")
    public ResponseEntity<ApiResponse<UserWalletResponse>> grantTokensForUser(
            @PathVariable Long userId,
            @Valid @RequestBody GrantTokensRequest request) {
        UserWalletResponse response = walletService.grantTokens(userId, request.getTokens(), request.getDescription());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GRANT_TOKENS, response));
    }

    @PostMapping("/create-payment")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Giáo viên: Tạo đơn hàng thanh toán VNPay để mua token")
    public ResponseEntity<ApiResponse<PaymentUrlResponse>> createPayment(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreatePaymentRequest request,
            HttpServletRequest httpRequest) {
        Long userId = userDetails.getAccount().getId();

        // Lấy IP address từ request
        String ipAddress = getClientIpAddress(httpRequest);
        request.setIpAddress(ipAddress);

        PaymentUrlResponse response = paymentOrderService.createPaymentOrder(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Tạo đơn hàng thanh toán thành công", response));
    }

    @GetMapping("/payment-callback")
    @Operation(summary = "Callback từ VNPay sau khi thanh toán")
    public ResponseEntity<?> paymentCallback(
            @RequestParam(required = false) String vnp_Amount,
            @RequestParam(required = false) String vnp_BankCode,
            @RequestParam(required = false) String vnp_BankTranNo,
            @RequestParam(required = false) String vnp_CardType,
            @RequestParam(required = false) String vnp_OrderInfo,
            @RequestParam(required = false) String vnp_PayDate,
            @RequestParam(required = false) String vnp_ResponseCode,
            @RequestParam(required = false) String vnp_TmnCode,
            @RequestParam(required = false) String vnp_TransactionNo,
            @RequestParam(required = false) String vnp_TransactionStatus,
            @RequestParam(required = false) String vnp_TxnRef,
            @RequestParam(required = false) String vnp_SecureHash,
            HttpServletRequest request) {
        return processPaymentCallback(vnp_Amount, vnp_BankCode, vnp_BankTranNo, vnp_CardType,
                vnp_OrderInfo, vnp_PayDate, vnp_ResponseCode, vnp_TmnCode, vnp_TransactionNo,
                vnp_TransactionStatus, vnp_TxnRef, vnp_SecureHash, request);
    }

    /**
     * Endpoint dự phòng cho VNPay callback (nếu VNPay merchant portal cấu hình URL này)
     * Forward đến payment-callback handler
     */
    @GetMapping("/api/vnpay/payment-return")
    @Operation(summary = "VNPay payment return endpoint (alias for payment-callback)")
    public ResponseEntity<?> vnpayPaymentReturn(
            @RequestParam(required = false) String vnp_Amount,
            @RequestParam(required = false) String vnp_BankCode,
            @RequestParam(required = false) String vnp_BankTranNo,
            @RequestParam(required = false) String vnp_CardType,
            @RequestParam(required = false) String vnp_OrderInfo,
            @RequestParam(required = false) String vnp_PayDate,
            @RequestParam(required = false) String vnp_ResponseCode,
            @RequestParam(required = false) String vnp_TmnCode,
            @RequestParam(required = false) String vnp_TransactionNo,
            @RequestParam(required = false) String vnp_TransactionStatus,
            @RequestParam(required = false) String vnp_TxnRef,
            @RequestParam(required = false) String vnp_SecureHash,
            HttpServletRequest request) {
        return processPaymentCallback(vnp_Amount, vnp_BankCode, vnp_BankTranNo, vnp_CardType,
                vnp_OrderInfo, vnp_PayDate, vnp_ResponseCode, vnp_TmnCode, vnp_TransactionNo,
                vnp_TransactionStatus, vnp_TxnRef, vnp_SecureHash, request);
    }

    /**
     * Xử lý payment callback từ VNPay
     */
    private ResponseEntity<?> processPaymentCallback(
            @RequestParam(required = false) String vnp_Amount,
            @RequestParam(required = false) String vnp_BankCode,
            @RequestParam(required = false) String vnp_BankTranNo,
            @RequestParam(required = false) String vnp_CardType,
            @RequestParam(required = false) String vnp_OrderInfo,
            @RequestParam(required = false) String vnp_PayDate,
            @RequestParam(required = false) String vnp_ResponseCode,
            @RequestParam(required = false) String vnp_TmnCode,
            @RequestParam(required = false) String vnp_TransactionNo,
            @RequestParam(required = false) String vnp_TransactionStatus,
            @RequestParam(required = false) String vnp_TxnRef,
            @RequestParam(required = false) String vnp_SecureHash,
            HttpServletRequest request) {

        try {
            // Lấy tất cả các tham số từ request để verify
            java.util.Map<String, String> params = new java.util.HashMap<>();
            java.util.Enumeration<String> paramNames = request.getParameterNames();
            while (paramNames.hasMoreElements()) {
                String paramName = paramNames.nextElement();
                String paramValue = request.getParameter(paramName);
                if (paramValue != null && !paramValue.isEmpty()) {
                    params.put(paramName, paramValue);
                }
            }

            // Verify payment với VNPay service (bao gồm cả vnp_SecureHash trong params)
            boolean isValid = vnPayService.verifyPayment(params, vnp_SecureHash);

            if (!isValid) {
                log.warn("Payment verification failed for order: {}", vnp_TxnRef);
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", "/admin/wallet?payment=failed")
                        .build();
            }

            // Kiểm tra nếu user hủy thanh toán (response code = "24" hoặc không có response code)
            if (vnp_ResponseCode == null || vnp_ResponseCode.isEmpty() || "24".equals(vnp_ResponseCode)) {
                // User đã hủy thanh toán
                log.info("Payment cancelled by user for order: {}", vnp_TxnRef);
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", "/admin/wallet?payment=cancelled")
                        .build();
            }

            // Xử lý callback từ VNPay
            paymentOrderService.processPaymentCallback(
                    vnp_TxnRef,
                    vnp_ResponseCode,
                    vnp_TransactionNo,
                    vnp_Amount
            );

            // Redirect về trang thành công hoặc thất bại
            if ("00".equals(vnp_ResponseCode)) {
                // Thanh toán thành công
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", "/admin/wallet?payment=success")
                        .build();
            } else {
                // Thanh toán thất bại
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", "/admin/wallet?payment=failed")
                        .build();
            }
        } catch (Exception e) {
            log.error("Error processing payment callback: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.FOUND)
                    .header("Location", "/admin/wallet?payment=error")
                    .build();
        }
    }

    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty() && !"unknown".equalsIgnoreCase(xForwardedFor)) {
            return xForwardedFor.split(",")[0].trim();
        }

        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty() && !"unknown".equalsIgnoreCase(xRealIp)) {
            return xRealIp;
        }

        return request.getRemoteAddr();
    }

}

