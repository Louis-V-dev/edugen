package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.response.MatrixResponse;

import java.util.List;

public interface MatrixService {
    List<MatrixResponse> findAll();
    MatrixResponse findById(Long id);
    MatrixResponse create(MatrixRequest request);
    MatrixResponse update(Long id, MatrixRequest request);
    void delete(Long id);
    MatrixResponse restore(Long id);
}

