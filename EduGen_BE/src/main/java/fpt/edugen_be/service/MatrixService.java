package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.base.PageResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface MatrixService {
    List<MatrixResponse> getAll();
    PageResponse<MatrixResponse> getAll(org.springframework.data.domain.Pageable pageable);
    MatrixResponse getById(Long id);
    MatrixResponse create(MatrixRequest request);
    MatrixResponse update(Long id, MatrixRequest request);
    void delete(Long id);
    MatrixResponse restore(Long id);

    PageResponse<MatrixResponse> search(String keyword, Long gradeId, Pageable pageable);
}
