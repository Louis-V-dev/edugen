package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.MatrixDetailRequest;
import fpt.edugen_be.dto.response.MatrixDetailResponse;
import fpt.edugen_be.base.PageResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface MatrixDetailService {
    List<MatrixDetailResponse> getAll();
    PageResponse<MatrixDetailResponse> getAll(org.springframework.data.domain.Pageable pageable);
    MatrixDetailResponse getById(Long id);
    MatrixDetailResponse create(MatrixDetailRequest request);
    MatrixDetailResponse update(Long id, MatrixDetailRequest request);
    void delete(Long id);
    MatrixDetailResponse restore(Long id);

    PageResponse<MatrixDetailResponse> search(String keyword, Long matrixId, Long topicId, Pageable pageable);
}
