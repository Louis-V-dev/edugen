package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.WalletConstant;
import fpt.edugen_be.dto.response.UserWalletResponse;
import fpt.edugen_be.dto.response.WalletTransactionResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.UserWallet;
import fpt.edugen_be.entity.WalletTransaction;
import fpt.edugen_be.exception.IllegalArgumentException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.UserWalletRepository;
import fpt.edugen_be.repository.WalletTransactionRepository;
import fpt.edugen_be.service.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class WalletServiceImpl implements WalletService {

    private final UserWalletRepository userWalletRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final AccountRepository accountRepository;

    @Override
    @Transactional
    public UserWalletResponse getWallet(Long userId) {
        // Kiểm tra role - chỉ TEACHER và ADMIN mới có wallet
        Account account = accountRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));

        if (account.getRole() == null) {
            throw new IllegalArgumentException("User không có role");
        }

        String roleName = account.getRole().getRoleName();
        if ("STUDENT".equals(roleName)) {
            throw new IllegalArgumentException("Học sinh không có wallet. Wallet chỉ dành cho giáo viên và admin.");
        }

        // Tự động tạo wallet nếu chưa có
        UserWallet wallet = getOrCreateWallet(userId);
        return toResponse(wallet);
    }

    @Override
    public boolean useTokens(Long userId, Integer tokensNeeded, String description) {
        UserWallet wallet = getOrCreateWallet(userId);
        if (wallet.getAiTokens() < tokensNeeded) {
            log.warn(WalletConstant.LOG_WARN_INSUFFICIENT_TOKENS, userId, tokensNeeded, wallet.getAiTokens());
            return false;
        }

        wallet.setAiTokens(wallet.getAiTokens() - tokensNeeded);
        userWalletRepository.save(wallet);

        createTransaction(userId, WalletConstant.TRANSACTION_TYPE_USE_TOKEN, BigDecimal.ZERO,
                -tokensNeeded, description != null ? description : WalletConstant.DEFAULT_DESCRIPTION_USE_TOKEN);

        log.info(WalletConstant.LOG_INFO_USED_TOKENS, userId, tokensNeeded);
        return true;
    }

    @Override
    @Transactional(readOnly = true)
    public boolean hasEnoughTokens(Long userId, Integer requiredTokens) {
        UserWallet wallet = getOrCreateWallet(userId);
        return wallet.getAiTokens() >= requiredTokens;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<WalletTransactionResponse> getTransactionHistory(Long userId, Pageable pageable) {
        Page<WalletTransaction> transactions = walletTransactionRepository
                .findByUser_IdAndIsDeletedFalseOrderByCreatedAtDesc(userId, pageable);
        return transactions.map(this::toTransactionResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<WalletTransactionResponse> getTransactionHistory(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<WalletTransactionResponse> paged = getTransactionHistory(userId, pageable);
        return PageResponse.<WalletTransactionResponse>builder()
                .data(paged.getContent())
                .page(paged.getNumber())
                .size(paged.getSize())
                .totalElements(paged.getTotalElements())
                .totalPages(paged.getTotalPages())
                .last(paged.isLast())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<WalletTransactionResponse> getTransactionHistory(Long userId) {
        List<WalletTransaction> transactions = walletTransactionRepository
                .findByUser_IdAndIsDeletedFalseOrderByCreatedAtDesc(userId);
        return transactions.stream()
                .map(this::toTransactionResponse)
                .collect(Collectors.toList());
    }

    @Override
    public void initializeWallet(Long userId) {
        if (userWalletRepository.existsByUser_IdAndIsDeletedFalse(userId)) {
            return;
        }

        Account user = accountRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));

        // Chỉ khởi tạo wallet cho TEACHER và ADMIN, không cho STUDENT
        if (user.getRole() == null) {
            throw new IllegalArgumentException("User không có role");
        }

        String roleName = user.getRole().getRoleName();
        if ("STUDENT".equals(roleName)) {
            throw new IllegalArgumentException("Học sinh không có wallet. Wallet chỉ dành cho giáo viên và admin.");
        }

        UserWallet wallet = UserWallet.builder()
                .user(user)
                .points(BigDecimal.ZERO)
                .aiTokens(0)
                .build();

        userWalletRepository.save(wallet);
        log.info(WalletConstant.LOG_INFO_INITIALIZED_WALLET, userId);
    }

    @Override
    public UserWalletResponse grantTokens(Long userId, Integer tokens, String description) {
        if (tokens == null || tokens <= 0) {
            throw new IllegalArgumentException("Số token phải lớn hơn 0");
        }
        UserWallet wallet = getOrCreateWallet(userId);
        wallet.setAiTokens(wallet.getAiTokens() + tokens);
        UserWallet saved = userWalletRepository.save(wallet);

        createTransaction(userId, WalletConstant.TRANSACTION_TYPE_GRANT_TOKENS,
                BigDecimal.ZERO, tokens,
                description != null ? description : WalletConstant.DEFAULT_DESCRIPTION_GRANT_TOKENS);

        return toResponse(saved);
    }

    @Override
    public UserWalletResponse purchaseTokens(Long userId, Integer tokens, String description) {
        // Chỉ cho phép giáo viên mua token
        Account account = accountRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));

        // Fetch role để tránh LazyInitializationException
        if (account.getRole() == null) {
            throw new IllegalArgumentException(WalletConstant.MESSAGE_FAILED_ONLY_TEACHER_CAN_PURCHASE);
        }

        String roleName = account.getRole().getRoleName();
        if (!"TEACHER".equals(roleName)) {
            throw new IllegalArgumentException(WalletConstant.MESSAGE_FAILED_ONLY_TEACHER_CAN_PURCHASE);
        }

        if (tokens == null || tokens <= 0) {
            throw new IllegalArgumentException("Số token phải lớn hơn 0");
        }

        UserWallet wallet = getOrCreateWallet(userId);
        wallet.setAiTokens(wallet.getAiTokens() + tokens);
        UserWallet saved = userWalletRepository.save(wallet);

        String transactionDescription = description != null
                ? description
                : String.format(WalletConstant.DESCRIPTION_PURCHASE_TOKENS_FORMAT, tokens);

        createTransaction(userId, WalletConstant.TRANSACTION_TYPE_PURCHASE_TOKENS,
                BigDecimal.ZERO, tokens, transactionDescription);

        log.info("Teacher {} đã mua {} token AI", userId, tokens);
        return toResponse(saved);
    }

    // Helper methods
    private UserWallet getOrCreateWallet(Long userId) {
        // Kiểm tra role trước khi tạo wallet
        Account account = accountRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));

        if (account.getRole() == null) {
            throw new IllegalArgumentException("User không có role");
        }

        String roleName = account.getRole().getRoleName();
        if ("STUDENT".equals(roleName)) {
            throw new IllegalArgumentException("Học sinh không có wallet. Wallet chỉ dành cho giáo viên và admin.");
        }

        return userWalletRepository.findByUser_IdAndIsDeletedFalse(userId)
                .orElseGet(() -> {
                    // Nếu chưa có, tạo mới
                    initializeWallet(userId);
                    return userWalletRepository.findByUser_IdAndIsDeletedFalse(userId)
                            .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_CANNOT_CREATE_WALLET));
                });
    }

    private void createTransaction(Long userId, String type,
                                   BigDecimal pointsChange, Integer tokensChange, String description) {
        Account user = accountRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));

        WalletTransaction transaction = WalletTransaction.builder()
                .user(user)
                .transactionType(type)
                .pointsChange(pointsChange)
                .tokensChange(tokensChange)
                .description(description)
                .build();

        walletTransactionRepository.save(transaction);
    }

    private UserWalletResponse toResponse(UserWallet wallet) {
        return UserWalletResponse.builder()
                .walletId(wallet.getId())
                .userId(wallet.getUser().getId())
                .username(wallet.getUser().getUsername())
                .points(wallet.getPoints())
                .aiTokens(wallet.getAiTokens())
                .build();
    }

    private WalletTransactionResponse toTransactionResponse(WalletTransaction transaction) {
        return WalletTransactionResponse.builder()
                .transactionId(transaction.getId())
                .userId(transaction.getUser().getId())
                .transactionType(transaction.getTransactionType())
                .pointsChange(transaction.getPointsChange())
                .tokensChange(transaction.getTokensChange())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}

