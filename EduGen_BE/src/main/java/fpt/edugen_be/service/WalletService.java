package fpt.edugen_be.service;

import fpt.edugen_be.dto.response.UserWalletResponse;
import fpt.edugen_be.dto.response.WalletTransactionResponse;
import fpt.edugen_be.base.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface WalletService {

    UserWalletResponse getWallet(UUID userId);

    boolean useTokens(UUID userId, Integer tokensNeeded, String description);

    boolean hasEnoughTokens(UUID userId, Integer requiredTokens);

    Page<WalletTransactionResponse> getTransactionHistory(UUID userId, Pageable pageable);
    List<WalletTransactionResponse> getTransactionHistory(UUID userId);
    PageResponse<WalletTransactionResponse> getTransactionHistory(UUID userId, int page, int size);

    void initializeWallet(UUID userId);

    UserWalletResponse grantTokens(UUID userId, Integer tokens, String description);

    UserWalletResponse purchaseTokens(UUID userId, Integer tokens, String description);
}

