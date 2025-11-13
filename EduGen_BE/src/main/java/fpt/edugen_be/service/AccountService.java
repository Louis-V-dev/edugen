package fpt.edugen_be.service;
import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.request.StudentRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import java.util.List;
import java.util.UUID;

public interface AccountService {

    List<AccountResponse> getAll();

    AccountResponse getById(UUID id);

    void createAccount(AccountRequest request);

    AccountResponse updateAccount(UUID id, AccountRequest request);

    void deleteAccount(UUID id);

    // Teacher management (Admin only)
    List<AccountResponse> findAllTeachers();

    // Student management (Admin and Teacher)
    List<AccountResponse> findAllStudents();

    void createStudent(StudentRequest request);

    AccountResponse getCurrentAccount();

    int getActiveUsers();
}
