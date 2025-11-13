package fpt.edugen_be.service;

import fpt.edugen_be.dto.response.UserWalletResponse;
import fpt.edugen_be.dto.response.WalletTransactionResponse;
import fpt.edugen_be.base.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface WalletService {

    UserWalletResponse getWallet(Long userId);

    boolean useTokens(Long userId, Integer tokensNeeded, String description);

    boolean hasEnoughTokens(Long userId, Integer requiredTokens);

    Page<WalletTransactionResponse> getTransactionHistory(Long userId, Pageable pageable);
    List<WalletTransactionResponse> getTransactionHistory(Long userId);
    PageResponse<WalletTransactionResponse> getTransactionHistory(Long userId, int page, int size);

    void initializeWallet(Long userId);

    UserWalletResponse grantTokens(Long userId, Integer tokens, String description);

    UserWalletResponse purchaseTokens(Long userId, Integer tokens, String description);
}

