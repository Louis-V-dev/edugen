package fpt.edugen_be.controller;

import fpt.edugen_be.service.PaymentOrderService;
import fpt.edugen_be.service.VNPayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@Tag(name = "VNPay", description = "VNPay payment gateway endpoints")
@RequestMapping("/api/vnpay")
@RequiredArgsConstructor
public class VNPayController {

    private final PaymentOrderService paymentOrderService;
    private final VNPayService vnPayService;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @GetMapping("/payment-return")
    @Operation(summary = "VNPay payment return endpoint")
    public ResponseEntity<?> paymentReturn(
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

        if (vnp_ResponseCode == null || vnp_ResponseCode.isEmpty() || "24".equals(vnp_ResponseCode)) {
            log.info("Payment cancelled by user for order: {}", vnp_TxnRef);
            return ResponseEntity.status(HttpStatus.FOUND)
                    .header("Location", frontendUrl + "/admin/wallet?payment=cancelled")
                    .build();
        }

        try {
            java.util.Map<String, String> params = new java.util.HashMap<>();
            java.util.Enumeration<String> paramNames = request.getParameterNames();
            while (paramNames.hasMoreElements()) {
                String paramName = paramNames.nextElement();
                String paramValue = request.getParameter(paramName);
                if (paramValue != null && !paramValue.isEmpty()) {
                    params.put(paramName, paramValue);
                }
            }

            if (vnp_SecureHash != null && !vnp_SecureHash.isEmpty() && vnp_TxnRef != null && !vnp_TxnRef.isEmpty()) {
                boolean isValid = vnPayService.verifyPayment(params, vnp_SecureHash);

                if (!isValid) {
                    log.warn("Payment verification failed for order: {}", vnp_TxnRef);
                    return ResponseEntity.status(HttpStatus.FOUND)
                            .header("Location", frontendUrl + "/admin/wallet?payment=failed")
                            .build();
                }
            } else {
                log.warn("Missing required parameters for payment verification: orderCode={}, hasHash={}",
                        vnp_TxnRef, vnp_SecureHash != null && !vnp_SecureHash.isEmpty());
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", frontendUrl + "/admin/wallet?payment=failed")
                        .build();
            }

            paymentOrderService.processPaymentCallback(
                    vnp_TxnRef,
                    vnp_ResponseCode,
                    vnp_TransactionNo,
                    vnp_Amount
            );

            if ("00".equals(vnp_ResponseCode)) {
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", frontendUrl + "/admin/wallet?payment=success")
                        .build();
            } else {
                return ResponseEntity.status(HttpStatus.FOUND)
                        .header("Location", frontendUrl + "/admin/wallet?payment=failed")
                        .build();
            }
        } catch (Exception e) {
            log.error("Error processing payment callback: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.FOUND)
                    .header("Location", frontendUrl + "/admin/wallet?payment=error")
                    .build();
        }
    }
}

