package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.MatrixDetailRequest;
import fpt.edugen_be.dto.response.MatrixDetailResponse;

import java.util.List;

public interface MatrixDetailService {
    List<MatrixDetailResponse> findAll();
    MatrixDetailResponse findById(Long id);
    MatrixDetailResponse create(MatrixDetailRequest request);
    MatrixDetailResponse update(Long id, MatrixDetailRequest request);
    void delete(Long id);
    MatrixDetailResponse restore(Long id);
}

