package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.Role;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.RoleRepository;
import fpt.edugen_be.service.AccountService;
import fpt.edugen_be.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final RoleRepository roleRepository;
    private final RoleService roleService;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<AccountResponse> findAll() {
        return accountRepository.findAll().stream()
                .filter(account -> !account.isDeleted())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public AccountResponse findByIdResponse(UUID id) {
        return toResponse(findById(id));
    }

    @Override
    public Account findById(UUID id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found with id: " + id));

        if (account.isDeleted()) {
            throw new RuntimeException("Account has been deleted");
        }
        return account;
    }

    @Override
    public AccountResponse create(AccountRequest request) {
        if (accountRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists: " + request.getUsername());
        }

        Role role = roleService.findByRoleName(request.getRoleName());

        Account account = toEntity(request, role);
        Account savedAccount = accountRepository.save(account);
        return toResponse(savedAccount);
    }

    @Override
    public AccountResponse update(UUID id, AccountRequest request) {
        Account account = findById(id);
        
        if (account.isDeleted()) {
            throw new RuntimeException("Cannot update deleted account");
        }

        Account existingAccount = accountRepository.findByUsername(request.getUsername());
        if (existingAccount != null && !existingAccount.getId().equals(id)) {
            throw new RuntimeException("Username already exists: " + request.getUsername());
        }

        Role role = roleService.findByRoleName(request.getRoleName());
        updateEntity(request, account, role);
        Account updatedAccount = accountRepository.save(account);
        return toResponse(updatedAccount);
    }

    @Override
    public void delete(UUID id) {
        Account account = findById(id);
        account.setDeleted(true);
        accountRepository.save(account);
    }



    // Mapping methods
    private Account toEntity(AccountRequest request, Role role) {
        return Account.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .role(role)
                .deleted(false)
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

    private void updateEntity(AccountRequest request, Account account, Role role) {
        account.setUsername(request.getUsername());
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            account.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        account.setEmail(request.getEmail());
        account.setRole(role);
    }
}
