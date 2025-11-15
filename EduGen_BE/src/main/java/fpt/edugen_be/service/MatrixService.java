package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.request.MatrixWithDetailsRequest;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.dto.response.MatrixTableResponse;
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

    /**
     * Tạo ma trận kèm theo tất cả các chi tiết (matrix details) trong một lần
     * Dùng để tạo ma trận 2 chiều như trong hình mẫu
     */
    MatrixResponse createWithDetails(MatrixWithDetailsRequest request);

    /**
     * Lấy ma trận theo dạng bảng 2 chiều đã được format
     * Dùng để hiển thị ma trận giống hình mẫu
     */
    MatrixTableResponse getMatrixTable(Long matrixId);

    /**
     * Lấy danh sách ma trận theo ID người tạo
     */
    List<MatrixResponse> getByCreatorId(Long creatorId);
}
