package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.SkillConstant;
import fpt.edugen_be.dto.request.SkillRequest;
import fpt.edugen_be.dto.response.SkillResponse;
import fpt.edugen_be.service.SkillService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = SkillConstant.SWAGGER_TAG_NAME, description = SkillConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(SkillConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class SkillController {

    private final SkillService skillService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy danh sách tất cả kĩ năng")
    public ResponseEntity<ApiResponse<List<SkillResponse>>> getAllSkills() {
        List<SkillResponse> skills = skillService.getAll();
        return ResponseEntity.ok(ApiResponse.<List<SkillResponse>>builder()
                .success(true)
                .message(SkillConstant.MESSAGE_SUCCESS_GET_ALL_SKILLS)
                .data(skills)
                .build());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin kĩ năng theo ID")
    public ResponseEntity<ApiResponse<SkillResponse>> getSkillById(@PathVariable Long id) {
        SkillResponse skill = skillService.getById(id);
        return ResponseEntity.ok(ApiResponse.<SkillResponse>builder()
                .success(true)
                .message(SkillConstant.MESSAGE_SUCCESS_GET_SKILL)
                .data(skill)
                .build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Tạo mới kĩ năng")
    public ResponseEntity<ApiResponse<SkillResponse>> createSkill(
            @Valid @RequestBody SkillRequest request) {
        SkillResponse skill = skillService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<SkillResponse>builder()
                        .success(true)
                        .message(SkillConstant.MESSAGE_SUCCESS_CREATE_SKILL)
                        .data(skill)
                        .build());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Cập nhật kĩ năng")
    public ResponseEntity<ApiResponse<SkillResponse>> updateSkill(
            @PathVariable Long id,
            @Valid @RequestBody SkillRequest request) {
        SkillResponse skill = skillService.update(id, request);
        return ResponseEntity.ok(ApiResponse.<SkillResponse>builder()
                .success(true)
                .message(SkillConstant.MESSAGE_SUCCESS_UPDATE_SKILL)
                .data(skill)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Xóa mềm kĩ năng")
    public ResponseEntity<ApiResponse<Void>> deleteSkill(@PathVariable Long id) {
        skillService.delete(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message(SkillConstant.MESSAGE_SUCCESS_DELETE_SKILL)
                .build());
    }

    @PutMapping(SkillConstant.RESTORE_PATH)
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Khôi phục kĩ năng đã xóa")
    public ResponseEntity<ApiResponse<SkillResponse>> restoreSkill(@PathVariable Long id) {
        SkillResponse skill = skillService.restore(id);
        return ResponseEntity.ok(ApiResponse.<SkillResponse>builder()
                .success(true)
                .message(SkillConstant.MESSAGE_SUCCESS_RESTORE_SKILL)
                .data(skill)
                .build());
    }
}


