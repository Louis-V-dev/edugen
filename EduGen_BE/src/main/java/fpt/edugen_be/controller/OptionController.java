package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.OptionConstant;
import fpt.edugen_be.dto.request.option.CreationOptionRequest;
import fpt.edugen_be.dto.request.option.UpdationOptionRequest;
import fpt.edugen_be.dto.response.OptionResponse;
import fpt.edugen_be.service.OptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(OptionConstant.API_BASE_PATH)
@RequiredArgsConstructor
@Slf4j
@Validated
public class OptionController {

    private final OptionService optionService;

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<OptionResponse>> getOptionById(@PathVariable UUID id) {
        OptionResponse option = optionService.getOptionById(id);
        return ResponseEntity.ok(ApiResponse.<OptionResponse>builder()
                .success(true)
                .message("Lấy thông tin option thành công")
                .data(option)
                .build());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<PageResponse<OptionResponse>>> getAllOptions(
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        PageResponse<OptionResponse> options = optionService.getAllOptions(pageable);
        return ResponseEntity.ok(ApiResponse.<PageResponse<OptionResponse>>builder()
                .success(true)
                .message("Lấy danh sách option thành công")
                .data(options)
                .build());
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<PageResponse<OptionResponse>>> searchOptions(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        PageResponse<OptionResponse> options = optionService.searchOptions(keyword, pageable);
        return ResponseEntity.ok(ApiResponse.<PageResponse<OptionResponse>>builder()
                .success(true)
                .message("Tìm kiếm option thành công")
                .data(options)
                .build());
    }

    @GetMapping("/question/{questionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<List<OptionResponse>>> getOptionsByQuestionId(
            @PathVariable UUID questionId) {
        List<OptionResponse> options = optionService.getOptionsByQuestionId(questionId);
        return ResponseEntity.ok(ApiResponse.<List<OptionResponse>>builder()
                .success(true)
                .message("Lấy danh sách option của question thành công")
                .data(options)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<OptionResponse>> createOption(
            @Valid @RequestBody CreationOptionRequest request) {
        OptionResponse option = optionService.createOption(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<OptionResponse>builder()
                        .success(true)
                        .message("Tạo option thành công")
                        .data(option)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<OptionResponse>> updateOption(
            @PathVariable UUID id,
            @Valid @RequestBody UpdationOptionRequest request) {
        OptionResponse option = optionService.updateOption(id, request);
        return ResponseEntity.ok(ApiResponse.<OptionResponse>builder()
                .success(true)
                .message("Cập nhật option thành công")
                .data(option)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> deleteOption(@PathVariable UUID id) {
        optionService.deleteOption(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Xóa option thành công")
                .build());
    }

    @PutMapping("/{id}/restore")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> restoreOption(@PathVariable UUID id) {
        optionService.restoreOption(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Khôi phục option thành công")
                .build());
    }

    @PostMapping("/question/{questionId}/option/{optionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<OptionResponse>> addOptionToQuestion(
            @PathVariable UUID questionId,
            @PathVariable UUID optionId,
            @RequestParam(required = false) Integer orderIndex) {
        OptionResponse option = optionService.addOptionToQuestion(questionId, optionId, orderIndex);
        return ResponseEntity.ok(ApiResponse.<OptionResponse>builder()
                .success(true)
                .message("Thêm option vào question thành công")
                .data(option)
                .build());
    }

    @DeleteMapping("/question/{questionId}/option/{optionId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<ApiResponse<Void>> removeOptionFromQuestion(
            @PathVariable UUID questionId,
            @PathVariable UUID optionId) {
        optionService.removeOptionFromQuestion(questionId, optionId);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Xóa option khỏi question thành công")
                .build());
    }
}

