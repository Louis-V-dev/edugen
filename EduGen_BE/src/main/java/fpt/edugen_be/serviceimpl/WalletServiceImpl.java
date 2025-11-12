package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.WalletConstant;
import fpt.edugen_be.dto.request.ExchangePointsRequest;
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
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;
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
    public UserWalletResponse getWallet(UUID userId) {
        // Tự động tạo wallet nếu chưa có
        UserWallet wallet = getOrCreateWallet(userId);
        return toResponse(wallet);
    }

    @Override
    public UserWalletResponse earnPoints(UUID userId, BigDecimal points, String description) {
        // Chỉ cho phép học sinh earn points
        Account account = accountRepository.findByIdWithRole(userId)
            .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));
        
        // Fetch role để tránh LazyInitializationException
        if (account.getRole() == null) {
            throw new IllegalArgumentException(WalletConstant.MESSAGE_FAILED_ONLY_STUDENT_CAN_EARN_POINTS);
        }
        
        String roleName = account.getRole().getRoleName();
        if (!"STUDENT".equals(roleName)) {
            throw new IllegalArgumentException(WalletConstant.MESSAGE_FAILED_ONLY_STUDENT_CAN_EARN_POINTS);
        }
        
        UserWallet wallet = getOrCreateWallet(userId);
        
        wallet.setPoints(wallet.getPoints().add(points));
        UserWallet saved = userWalletRepository.save(wallet);
        
        createTransaction(userId, WalletConstant.TRANSACTION_TYPE_EARN_POINTS, points, 0,
            description != null ? description : WalletConstant.DEFAULT_DESCRIPTION_EARN_POINTS);
        
        log.info(WalletConstant.LOG_INFO_EARNED_POINTS, userId, points);
        return toResponse(saved);
    }

    @Override
    public BigDecimal calculatePointsByScoreLevel(Double score, Integer totalPoints) {
        if (score == null || totalPoints == null || totalPoints <= 0) {
            return WalletConstant.POINTS_LEVEL_0;
        }
        
        // Tính phần trăm điểm đạt được
        BigDecimal scoreDecimal = BigDecimal.valueOf(score);
        BigDecimal totalPointsDecimal = BigDecimal.valueOf(totalPoints);
        BigDecimal percentage = scoreDecimal
            .divide(totalPointsDecimal, 4, RoundingMode.HALF_UP)
            .multiply(BigDecimal.valueOf(100));
        
        // Áp dụng ngưỡng theo mức độ
        if (percentage.compareTo(WalletConstant.THRESHOLD_NO_POINTS) < 0) {
            // Dưới 50 điểm: không tích điểm
            return WalletConstant.POINTS_LEVEL_0;
        } else if (percentage.compareTo(WalletConstant.THRESHOLD_LEVEL_1) >= 0 
                && percentage.compareTo(WalletConstant.THRESHOLD_LEVEL_2) < 0) {
            // 50-70 điểm: tích 10 điểm
            return WalletConstant.POINTS_LEVEL_1;
        } else if (percentage.compareTo(WalletConstant.THRESHOLD_LEVEL_2) >= 0 
                && percentage.compareTo(WalletConstant.THRESHOLD_LEVEL_3) < 0) {
            // 70-85 điểm: tích 20 điểm
            return WalletConstant.POINTS_LEVEL_2;
        } else {
            // 85-100 điểm: tích 30 điểm
            return WalletConstant.POINTS_LEVEL_3;
        }
    }

    @Override
    public UserWalletResponse exchangePointsForTokens(UUID userId, ExchangePointsRequest request) {
        // Chỉ cho phép học sinh exchange points
        Account account = accountRepository.findByIdWithRole(userId)
            .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));
        
        // Fetch role để tránh LazyInitializationException
        if (account.getRole() == null) {
            throw new IllegalArgumentException(WalletConstant.MESSAGE_FAILED_ONLY_STUDENT_CAN_EXCHANGE);
        }
        
        String roleName = account.getRole().getRoleName();
        if (!"STUDENT".equals(roleName)) {
            throw new IllegalArgumentException(WalletConstant.MESSAGE_FAILED_ONLY_STUDENT_CAN_EXCHANGE);
        }
        
        BigDecimal pointsToExchange = request.getPoints();
        
        // Validate minimum points required
        if (pointsToExchange.compareTo(WalletConstant.POINTS_REQUIRED_PER_EXCHANGE) < 0) {
            throw new IllegalArgumentException(
                String.format(WalletConstant.MESSAGE_FAILED_MINIMUM_POINTS_REQUIRED, 
                    WalletConstant.POINTS_REQUIRED_PER_EXCHANGE)
            );
        }
        
        // Tính số token nhận được theo tỉ lệ 10 points = 1 token (làm tròn xuống)
        // Ví dụ: 185 points -> 18 token, dư 5 points trả lại
        BigDecimal tokensDecimal = pointsToExchange
            .divide(WalletConstant.POINTS_REQUIRED_PER_EXCHANGE, 0, RoundingMode.DOWN);
        int tokensReceived = tokensDecimal.intValue();
        
        if (tokensReceived <= 0) {
            throw new IllegalArgumentException(
                String.format(WalletConstant.MESSAGE_FAILED_MINIMUM_POINTS_REQUIRED, 
                    WalletConstant.POINTS_REQUIRED_PER_EXCHANGE)
            );
        }
        
        // Get or create wallet (consistent with other methods)
        UserWallet wallet = getOrCreateWallet(userId);
        BigDecimal currentPoints = wallet.getPoints();
        // Validate sufficient points
        if (currentPoints.compareTo(pointsToExchange) < 0) {
            log.warn("Insufficient points - User: {}, Requested: {}, Available: {}", 
                userId, pointsToExchange, currentPoints);
            throw new IllegalArgumentException(
                String.format(WalletConstant.MESSAGE_FAILED_INSUFFICIENT_POINTS, 
                    pointsToExchange, currentPoints)
            );
        }
        
        // Update wallet: subtract ONLY exchanged points and add tokens, keep remainder
        BigDecimal pointsExchanged = BigDecimal.valueOf(tokensReceived).multiply(WalletConstant.POINTS_REQUIRED_PER_EXCHANGE);
        wallet.setPoints(currentPoints.subtract(pointsExchanged));
        wallet.setAiTokens(wallet.getAiTokens() + tokensReceived);
        UserWallet saved = userWalletRepository.save(wallet);
        
        // Create transaction record
        createTransaction(userId, WalletConstant.TRANSACTION_TYPE_EXCHANGE_POINTS,
            pointsExchanged.negate(), tokensReceived, 
            String.format(WalletConstant.DESCRIPTION_EXCHANGE_FORMAT, pointsExchanged, tokensReceived));
        
        log.info(WalletConstant.LOG_INFO_EXCHANGED_POINTS, userId, pointsToExchange, tokensReceived);
        return toResponse(saved);
    }

    @Override
    public boolean useTokens(UUID userId, Integer tokensNeeded, String description) {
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
    public boolean hasEnoughTokens(UUID userId, Integer requiredTokens) {
        UserWallet wallet = getOrCreateWallet(userId);
        return wallet.getAiTokens() >= requiredTokens;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<WalletTransactionResponse> getTransactionHistory(UUID userId, Pageable pageable) {
        Page<WalletTransaction> transactions = walletTransactionRepository
            .findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(userId, pageable);
        return transactions.map(this::toTransactionResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<WalletTransactionResponse> getTransactionHistory(UUID userId, int page, int size) {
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
    public List<WalletTransactionResponse> getTransactionHistory(UUID userId) {
        List<WalletTransaction> transactions = walletTransactionRepository
            .findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(userId);
        return transactions.stream()
            .map(this::toTransactionResponse)
            .collect(Collectors.toList());
    }

    @Override
    public void initializeWallet(UUID userId) {
        if (userWalletRepository.existsByUser_IdAndIsDeletedFalse(userId)) {
            return;
        }
        
        Account user = accountRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_USER_NOT_FOUND));
        
        UserWallet wallet = UserWallet.builder()
            .user(user)
            .points(BigDecimal.ZERO)
            .aiTokens(0)
            .build();
        
        userWalletRepository.save(wallet);
        log.info(WalletConstant.LOG_INFO_INITIALIZED_WALLET, userId);
    }

    @Override
    public UserWalletResponse grantTokens(UUID userId, Integer tokens, String description) {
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
    public UserWalletResponse purchaseTokens(UUID userId, Integer tokens, String description) {
        // Chỉ cho phép giáo viên mua token
        Account account = accountRepository.findByIdWithRole(userId)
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
    private UserWallet getOrCreateWallet(UUID userId) {
        return userWalletRepository.findByUser_IdAndIsDeletedFalse(userId)
            .orElseGet(() -> {
                // Nếu chưa có, tạo mới
                initializeWallet(userId);
                return userWalletRepository.findByUser_IdAndIsDeletedFalse(userId)
                    .orElseThrow(() -> new ResourceNotFoundException(WalletConstant.MESSAGE_FAILED_CANNOT_CREATE_WALLET));
            });
    }

    private void createTransaction(UUID userId, String type, 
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

