package fpt.edugen_be.service;
import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.request.AccountUpdateRequest;
import fpt.edugen_be.dto.request.StudentRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import java.util.List;

public interface AccountService {

    List<AccountResponse> getAll();

    AccountResponse getById(Long id);

    void createAccount(AccountRequest request);

    AccountResponse updateAccount(Long id, AccountUpdateRequest request);

    void deleteAccount(Long id);

    AccountResponse restoreAccount(Long id);

    // Teacher management (Admin only)
    List<AccountResponse> findAllTeachers();

    // Student management (Admin and Teacher)
    List<AccountResponse> findAllStudents();

    void createStudent(StudentRequest request);

    AccountResponse getCurrentAccount();

    AccountResponse updateCurrentAccountEmail(String email);

    void updateCurrentAccountPassword(String currentPassword, String newPassword);

    int getActiveUsers();
}
