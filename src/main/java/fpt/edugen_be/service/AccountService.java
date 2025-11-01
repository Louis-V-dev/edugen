package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.AccountRequest;
import fpt.edugen_be.dto.response.AccountResponse;
import fpt.edugen_be.entity.Account;

import java.util.List;
import java.util.UUID;

public interface AccountService {

    List<AccountResponse> findAll();

    AccountResponse findByIdResponse(UUID id);

    Account findById(UUID id);

    AccountResponse create(AccountRequest request);

    AccountResponse update(UUID id, AccountRequest request);

    void delete(UUID id);



}
