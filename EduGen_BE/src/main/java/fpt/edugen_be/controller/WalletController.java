package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.WalletConstant;
import fpt.edugen_be.dto.request.ExchangePointsRequest;
import fpt.edugen_be.dto.request.GrantTokensRequest;
import fpt.edugen_be.dto.request.PurchaseTokensRequest;
import fpt.edugen_be.dto.response.UserWalletResponse;
import fpt.edugen_be.dto.response.WalletTransactionResponse;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.service.WalletService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@Tag(name = WalletConstant.SWAGGER_TAG_NAME, description = WalletConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(WalletConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy thông tin wallet của user hiện tại")
    public ResponseEntity<ApiResponse<UserWalletResponse>> getMyWallet(@AuthenticationPrincipal CustomUserDetails userDetails) {
        UUID userId = userDetails.getAccount().getId();
        UserWalletResponse response = walletService.getWallet(userId);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_WALLET, response));
    }

    @GetMapping("/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin wallet của user (Admin/Teacher)")
    public ResponseEntity<ApiResponse<UserWalletResponse>> getUserWallet(@PathVariable UUID userId) {
        UserWalletResponse response = walletService.getWallet(userId);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_WALLET, response));
    }

    @PostMapping("/exchange")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Đổi điểm lấy token AI", description = "Chỉ học sinh mới có thể đổi điểm lấy token AI")
    public ResponseEntity<ApiResponse<UserWalletResponse>> exchangePoints(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ExchangePointsRequest request) {
        UUID userId = userDetails.getAccount().getId();
        UserWalletResponse response = walletService.exchangePointsForTokens(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_EXCHANGE_POINTS, response));
    }

    @GetMapping("/me/transactions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy lịch sử giao dịch của user hiện tại")
    public ResponseEntity<ApiResponse<PageResponse<WalletTransactionResponse>>> getMyTransactionHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        UUID userId = userDetails.getAccount().getId();
        PageResponse<WalletTransactionResponse> pageResponse = walletService.getTransactionHistory(userId, page, size);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_TRANSACTIONS, pageResponse));
    }

    @GetMapping("/{userId}/transactions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy lịch sử giao dịch của user (Admin/Teacher)")
    public ResponseEntity<ApiResponse<PageResponse<WalletTransactionResponse>>> getUserTransactionHistory(
            @PathVariable UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageResponse<WalletTransactionResponse> pageResponse = walletService.getTransactionHistory(userId, page, size);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_TRANSACTIONS, pageResponse));
    }

    @GetMapping("/check-tokens")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Học sinh: Kiểm tra có đủ token không (của chính mình)")
    public ResponseEntity<ApiResponse<Boolean>> checkTokens(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam Integer requiredTokens) {
        UUID userId = userDetails.getAccount().getId();
        boolean hasEnough = walletService.hasEnoughTokens(userId, requiredTokens);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_CHECK_TOKENS, hasEnough));
    }

    @GetMapping("/{userId}/check-tokens")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Admin/Teacher: Kiểm tra token của user theo userId")
    public ResponseEntity<ApiResponse<Boolean>> checkTokensForUser(
            @PathVariable UUID userId,
            @RequestParam Integer requiredTokens) {
        boolean hasEnough = walletService.hasEnoughTokens(userId, requiredTokens);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_CHECK_TOKENS, hasEnough));
    }

    @PostMapping("/admin/{userId}/grant-tokens")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin: Cấp token AI cho user")
    public ResponseEntity<ApiResponse<UserWalletResponse>> grantTokensForUser(
            @PathVariable UUID userId,
            @Valid @RequestBody GrantTokensRequest request) {
        UserWalletResponse response = walletService.grantTokens(userId, request.getTokens(), request.getDescription());
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GRANT_TOKENS, response));
    }

    @PostMapping("/purchase-tokens")
    @PreAuthorize("hasRole('TEACHER')")
    @Operation(summary = "Giáo viên: Mua token AI")
    public ResponseEntity<ApiResponse<UserWalletResponse>> purchaseTokens(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody PurchaseTokensRequest request) {
        UUID userId = userDetails.getAccount().getId();
        UserWalletResponse response = walletService.purchaseTokens(userId, request.getTokens(), request.getDescription());
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_PURCHASE_TOKENS, response));
    }

}

