package fpt.edugen_be.service;
import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import java.util.List;
import java.util.UUID;

public interface AccountService {

    List<AccountResponse> findAll();

    AccountResponse getById(UUID id);

    void create(AccountRequest request);

    AccountResponse update(UUID id, AccountRequest request);

    void delete(UUID id);

    // Teacher management (Admin only)
    List<AccountResponse> findAllTeachers();

    // Student management (Admin and Teacher)
    List<AccountResponse> findAllStudents();

    void createStudent(AccountRequest request);

    AccountResponse getCurrentAccount();

}
