package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.AccountConstant;
import fpt.edugen_be.constant.WalletConstant;
import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.request.AccountUpdateRequest;
import fpt.edugen_be.dto.request.StudentRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.Role;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.exception.ResourceAlreadyExistsException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.service.AccountService;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.service.RoleService;
import fpt.edugen_be.service.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final RoleService roleService;
    private final PasswordEncoder passwordEncoder;
    private final WalletService walletService;

    @Lazy
    @Autowired
    private DashboardService dashboardService;

    @Override
    public List<AccountResponse> getAll() {
        return accountRepository.findAll().stream()
                .filter(account -> !account.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public AccountResponse getById(Long id) {
        log.info(AccountConstant.LOG_INFO_FINDING_ACCOUNT_BY_ID, id);
        Account account = getAccountEntityById(id);
        return toResponse(account);
    }

    private Account getAccountEntityById(Long id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(AccountConstant.LOG_FAILED_ACCOUNT_NOT_FOUND, id);
                    return new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND);
                });
        
        log.info(AccountConstant.LOG_SUCCESS_ACCOUNT_FOUND, id);
        return account;
    }

    @Override
    public void createAccount(AccountRequest request) {
        log.info(AccountConstant.LOG_INFO_ATTEMPTING_CREATE_ACCOUNT, request.getUsername());

        Role role = roleService.findByRoleName(request.getRoleName());

        Account account = toEntity(request, role);
        accountRepository.save(account);
        log.info(AccountConstant.LOG_SUCCESS_ACCOUNT_CREATED);
        dashboardService.triggerDashboardUpdate();
    }

    @Override
    public AccountResponse updateAccount(Long id, AccountUpdateRequest request) {
        Account account = getAccountEntityById(id);

        Role role = roleService.findByRoleName(request.getRoleName());
        updateEntity(request, account, role);
        Account updatedAccount = accountRepository.save(account);
        dashboardService.triggerDashboardUpdate();
        return toResponse(updatedAccount);
    }

    @Override
    public void deleteAccount(Long id) {
        Account account = getAccountEntityById(id);
        account.setDeleted(true);
        accountRepository.save(account);
        dashboardService.triggerDashboardUpdate();
    }

    @Override
    public List<AccountResponse> findAllTeachers() {
        return accountRepository.findByRoleRoleNameAndIsDeletedFalse(RoleEnum.TEACHER.name()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public List<AccountResponse> findAllStudents() {
        return accountRepository.findByRoleRoleNameAndIsDeletedFalse(RoleEnum.STUDENT.name()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public void createStudent(StudentRequest request) {
        log.info(AccountConstant.LOG_INFO_ATTEMPTING_CREATE_ACCOUNT, request.getUsername());
        
        // Check if username already exists
        if (accountRepository.existsByUsername(request.getUsername())) {
            log.warn("Username already exists: {}", request.getUsername());
            throw new ResourceAlreadyExistsException(AccountConstant.MESSAGE_FAILED_USERNAME_EXISTS);
        }

        // Check if email already exists
        if (accountRepository.existsByEmail(request.getEmail())) {
            log.warn("Email already exists: {}", request.getEmail());
            throw new ResourceAlreadyExistsException(AccountConstant.MESSAGE_FAILED_EMAIL_EXISTS);
        }
        
        Role role = roleService.findByRoleName(RoleEnum.STUDENT.name());
        Account account = toEntityFromStudentRequest(request, role);
        Account savedAccount = accountRepository.save(account);
        log.info(AccountConstant.LOG_SUCCESS_ACCOUNT_CREATED);
        
        // Initialize wallet for student
        walletService.initializeWallet(savedAccount.getId());
        log.info(WalletConstant.LOG_INFO_INITIALIZED_WALLET, savedAccount.getId());
        dashboardService.triggerDashboardUpdate();
    }

    @Override
    @Transactional(readOnly = true)
    public int getActiveUsers() {
        List<Account> allAccounts = accountRepository.findAll();
        return (int) allAccounts.stream()
                .filter(account -> !account.isDeleted())
                .count();
        // Học sinh không có wallet - wallet chỉ dành cho giáo viên
    }

    @Override
    public AccountResponse getCurrentAccount() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            log.warn(AccountConstant.LOG_FAILED_ACCOUNT_NOT_FOUND, "current user");
            throw new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND);
        }

        Account account = userDetails.getAccount();
        
        if (account == null) {
            log.warn(AccountConstant.LOG_FAILED_ACCOUNT_NOT_FOUND, "current user");
            throw new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND);
        }
        
        log.info(AccountConstant.LOG_SUCCESS_ACCOUNT_FOUND, account.getId());
        return toResponse(account);
    }

    @Override
    @Transactional
    public AccountResponse updateCurrentAccountEmail(String email) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            log.warn(AccountConstant.LOG_FAILED_ACCOUNT_NOT_FOUND, "current user");
            throw new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND);
        }

        Account account = userDetails.getAccount();
        
        if (account == null) {
            log.warn(AccountConstant.LOG_FAILED_ACCOUNT_NOT_FOUND, "current user");
            throw new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND);
        }

        // Check if email already exists (excluding current user's email)
        if (!email.equals(account.getEmail()) && accountRepository.existsByEmail(email)) {
            log.warn("Email already exists: {}", email);
            throw new ResourceAlreadyExistsException(AccountConstant.MESSAGE_FAILED_EMAIL_EXISTS);
        }

        account.setEmail(email);
        Account updatedAccount = accountRepository.save(account);
        log.info("Updated email for account: {}", account.getId());
        
        return toResponse(updatedAccount);
    }

    @Override
    @Transactional
    public void updateCurrentAccountPassword(String currentPassword, String newPassword) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            log.warn(AccountConstant.LOG_FAILED_ACCOUNT_NOT_FOUND, "current user");
            throw new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND);
        }

        Account account = userDetails.getAccount();
        
        if (account == null) {
            log.warn(AccountConstant.LOG_FAILED_ACCOUNT_NOT_FOUND, "current user");
            throw new ResourceNotFoundException(AccountConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND);
        }

        // Verify current password
        if (!passwordEncoder.matches(currentPassword, account.getPassword())) {
            log.warn("Invalid current password for account: {}", account.getId());
            throw new BadCredentialsException("Mật khẩu hiện tại không đúng");
        }

        // Check if new password is same as current password
        if (passwordEncoder.matches(newPassword, account.getPassword())) {
            log.warn("New password is same as current password for account: {}", account.getId());
            throw new IllegalArgumentException("Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        // Update password
        account.setPassword(passwordEncoder.encode(newPassword));
        accountRepository.save(account);
        log.info("Updated password for account: {}", account.getId());
    }



    private Account toEntity(AccountRequest request, Role role) {
        return Account.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .role(role)
                .isDeleted(false)
                .build();
    }

    private Account toEntityFromStudentRequest(StudentRequest request, Role role) {
        return Account.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .role(role)
                .isDeleted(false)
                .build();
    }

    private AccountResponse toResponse(Account account) {
        return AccountResponse.builder()
                .id(account.getId())
                .username(account.getUsername())
                .email(account.getEmail())
                .roleName(account.getRole() != null ? account.getRole().getRoleName() : null)
                .deleted(account.isDeleted())
                .build();
    }

    private void updateEntity(AccountUpdateRequest request, Account account, Role role) {
        account.setUsername(request.getUsername());
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            account.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        if(request.getEmail() != null && !request.getEmail().isEmpty()) {
            // Check if email already exists (excluding current user's email)
            if (!request.getEmail().equals(account.getEmail()) && accountRepository.existsByEmail(request.getEmail())) {
                log.warn("Email already exists: {}", request.getEmail());
                throw new ResourceAlreadyExistsException(AccountConstant.MESSAGE_FAILED_EMAIL_EXISTS);
            }
            account.setEmail(request.getEmail());
        }

        if(role != null) {
            account.setRole(role);
        }

    }
}
