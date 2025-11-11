package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.WalletConstant;
import fpt.edugen_be.dto.request.ExchangePointsRequest;
import fpt.edugen_be.dto.response.UserWalletResponse;
import fpt.edugen_be.dto.response.WalletTransactionResponse;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.service.WalletService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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
    public ResponseEntity<ApiResponse<UserWalletResponse>> getMyWallet(Authentication authentication) {
        UUID userId = getUserIdFromAuth(authentication);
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
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Đổi điểm lấy token AI")
    public ResponseEntity<ApiResponse<UserWalletResponse>> exchangePoints(
            Authentication authentication,
            @Valid @RequestBody ExchangePointsRequest request) {
        UUID userId = getUserIdFromAuth(authentication);
        UserWalletResponse response = walletService.exchangePointsForTokens(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_EXCHANGE_POINTS, response));
    }

    @GetMapping("/me/transactions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER', 'STUDENT')")
    @Operation(summary = "Lấy lịch sử giao dịch của user hiện tại")
    public ResponseEntity<ApiResponse<PageResponse<WalletTransactionResponse>>> getMyTransactionHistory(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        UUID userId = getUserIdFromAuth(authentication);
        Pageable pageable = PageRequest.of(page, size);
        Page<WalletTransactionResponse> transactions = walletService.getTransactionHistory(userId, pageable);
        
        PageResponse<WalletTransactionResponse> pageResponse = PageResponse.<WalletTransactionResponse>builder()
            .data(transactions.getContent())
            .page(transactions.getNumber())
            .size(transactions.getSize())
            .totalElements(transactions.getTotalElements())
            .totalPages(transactions.getTotalPages())
            .last(transactions.isLast())
            .build();
        
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_GET_TRANSACTIONS, pageResponse));
    }

    @GetMapping("/check-tokens")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Kiểm tra có đủ token không")
    public ResponseEntity<ApiResponse<Boolean>> checkTokens(
            Authentication authentication,
            @RequestParam Integer requiredTokens) {
        UUID userId = getUserIdFromAuth(authentication);
        boolean hasEnough = walletService.hasEnoughTokens(userId, requiredTokens);
        return ResponseEntity.ok(ApiResponse.success(WalletConstant.MESSAGE_SUCCESS_CHECK_TOKENS, hasEnough));
    }

    private UUID getUserIdFromAuth(Authentication authentication) {
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new RuntimeException("Không thể lấy thông tin user");
        }
        
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        if (userDetails.getAccount() == null) {
            throw new RuntimeException("Không tìm thấy thông tin account");
        }
        
        return userDetails.getAccount().getId();
    }
}

