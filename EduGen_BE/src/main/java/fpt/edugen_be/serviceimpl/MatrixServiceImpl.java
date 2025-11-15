package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.base.PageResponse;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.constant.MatrixConstant;
import fpt.edugen_be.dto.request.MatrixPercentageRequest;
import fpt.edugen_be.dto.request.MatrixRequest;
import fpt.edugen_be.dto.request.MatrixWithDetailsRequest;
import fpt.edugen_be.dto.response.MatrixDetailResponse;
import fpt.edugen_be.dto.response.MatrixPercentageResponse;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.dto.response.MatrixTableResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.entity.MatrixDetail;
import fpt.edugen_be.entity.MatrixPercentage;
import fpt.edugen_be.entity.Skill;
import fpt.edugen_be.entity.Topic;
import fpt.edugen_be.exception.EntityValidationException;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.exception.ForbiddenException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.repository.SkillRepository;
import fpt.edugen_be.repository.TopicRepository;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.specification.MatrixSpecification;
import fpt.edugen_be.service.MatrixService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatrixServiceImpl implements MatrixService {

    private final MatrixRepository matrixRepository;
    private final GradeRepository gradeRepository;
    private final TopicRepository topicRepository;
    private final LevelRepository levelRepository;
    private final SkillRepository skillRepository;
    private final AccountRepository accountRepository;

    /**
     * Check if current user is ADMIN
     */
    private boolean isAdmin(Account account) {
        if (account == null || account.getRole() == null) {
            return false;
        }
        String roleName = account.getRole().getRoleName();
        return RoleEnum.ADMIN.name().equalsIgnoreCase(roleName);
    }

    /**
     * Check if current user has permission to access matrix
     * ADMIN can access all matrices, TEACHER can only access their own matrices
     */
    private void checkMatrixAccessPermission(Matrix matrix) {
        Account currentAccount = getCurrentAccount();
        if (currentAccount == null) {
            throw new ForbiddenException("Không có quyền truy cập ma trận này");
        }

        // ADMIN can access all matrices
        if (isAdmin(currentAccount)) {
            return;
        }

        // TEACHER can only access their own matrices
        if (matrix.getCreatedById() == null || !matrix.getCreatedById().equals(currentAccount.getId())) {
            throw new ForbiddenException("Bạn không có quyền truy cập ma trận này");
        }
    }

    private void ensureUniqueActivePerScope(Long gradeId, fpt.edugen_be.enums.AssessmentType assessmentType, Long excludeId, Long createdById) {
        if (assessmentType == null || gradeId == null) return;
        
        // If createdById is provided, check uniqueness per creator (for teachers)
        // Otherwise, check global uniqueness (for admin or backward compatibility)
        long count;
        if (createdById != null) {
            count = (excludeId == null)
                    ? matrixRepository.countActiveByScopeAndCreator(gradeId, assessmentType, createdById)
                    : matrixRepository.countActiveByScopeAndCreatorExcludingId(gradeId, assessmentType, createdById, excludeId);
        } else {
            count = (excludeId == null)
                    ? matrixRepository.countByGrade_GradeIdAndAssessmentTypeAndIsDeletedFalseAndIsActiveTrue(gradeId, assessmentType)
                    : matrixRepository.countActiveByScopeExcludingId(gradeId, assessmentType, excludeId);
        }
        
        if (count > 0) {
            if (createdById != null) {
                throw new IllegalStateException("Bạn đã có ma trận ACTIVE cho khối và assessmentType này. Vui lòng chuyển ma trận cũ sang trạng thái khác hoặc dùng assessmentType khác.");
            } else {
                throw new IllegalStateException("Đã tồn tại ma trận ACTIVE cho khối và assessmentType này. Vui lòng chuyển ma trận cũ sang trạng thái khác hoặc dùng assessmentType khác.");
            }
        }
    }

    @Override
    public List<MatrixResponse> getAll() {
        Account currentAccount = getCurrentAccount();
        if (currentAccount == null) {
            return List.of();
        }

        // ADMIN can see all matrices
        if (isAdmin(currentAccount)) {
            return matrixRepository.findAll().stream()
                    .filter(matrix -> !matrix.isDeleted())
                    .map(this::toResponse)
                    .toList();
        }

        // TEACHER can only see their own matrices
        return matrixRepository.findByCreatedByIdAndIsDeletedFalse(currentAccount.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public PageResponse<MatrixResponse> getAll(Pageable pageable) {
        Account currentAccount = getCurrentAccount();
        if (currentAccount == null) {
            return PageResponse.<MatrixResponse>builder()
                    .data(List.of())
                    .page(0)
                    .size(pageable.getPageSize())
                    .totalElements(0)
                    .totalPages(0)
                    .last(true)
                    .build();
        }

        Specification<Matrix> spec = Specification.allOf(MatrixSpecification.notDeleted());
        
        // TEACHER can only see their own matrices
        if (!isAdmin(currentAccount)) {
            spec = spec.and((root, query, cb) -> 
                cb.equal(root.get("createdById"), currentAccount.getId())
            );
        }

        Page<Matrix> page = matrixRepository.findAll(spec, pageable);
        List<MatrixResponse> data = page.getContent().stream().map(this::toResponse).toList();
        return PageResponse.<MatrixResponse>builder()
                .data(data)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    @Override
    public MatrixResponse getById(Long id) {
        log.info(MatrixConstant.LOG_INFO_SHOWING_MATRIX, id);
        Matrix matrix = getMatrixEntityByIdWithDetails(id);
        // Check access permission
        checkMatrixAccessPermission(matrix);
        // Use toResponseWithDetails to include matrix details for export
        return toResponseWithDetails(matrix);
    }

    @Override
    public MatrixResponse create(MatrixRequest request) {
        log.info(MatrixConstant.LOG_INFO_CREATING_MATRIX, request.getName());

        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });

        // Tự động tính percentageBasic và percentageAdvanced nếu có percentage
        if (request.getPercentage() != null) {
            autoCalculateGroupPercentages(request.getPercentage());
            validatePercentage(request.getPercentage());
        }

        // Get current account first to check uniqueness per creator
        Account currentAccount = getCurrentAccount();
        Long creatorId = currentAccount != null ? currentAccount.getId() : null;

        Matrix matrix = Matrix.builder()
                .grade(grade)
                .name(request.getName())
                .totalQuestions(request.getTotalQuestions())
                .percentage(request.getPercentage() != null ? toEntityPercentage(request.getPercentage()) : null)
                .build();
        AssessmentType assessmentType = resolveAssessmentType(request.getAssessmentType());
        matrix.setAssessmentType(assessmentType);
        
        // Check uniqueness - per creator if creatorId exists, otherwise global
        ensureUniqueActivePerScope(grade.getGradeId(), assessmentType, null, creatorId);

        // Set createdById from current user
        if (currentAccount != null) {
            matrix.setCreatedById(currentAccount.getId());
        }

        Matrix savedMatrix = matrixRepository.save(matrix);
        log.info(MatrixConstant.LOG_SUCCESS_CREATE_MATRIX, savedMatrix.getId());
        return toResponse(savedMatrix);
    }

    @Override
    public MatrixResponse update(Long id, MatrixRequest request) {
        log.info(MatrixConstant.LOG_INFO_UPDATING_MATRIX, id);

        Matrix matrix = getMatrixEntityById(id);
        // Check access permission
        checkMatrixAccessPermission(matrix);

        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> {
                        log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                        return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                    });
            matrix.setGrade(grade);
        }

        if(request.getName() != null) {
            matrix.setName(request.getName());
        }

        if(request.getTotalQuestions() != null) {
            matrix.setTotalQuestions(request.getTotalQuestions());
        }

        // Validate và cập nhật percentage nếu có
        if (request.getPercentage() != null) {
            validatePercentage(request.getPercentage());
            matrix.setPercentage(toEntityPercentage(request.getPercentage()));
        }

        if (request.getAssessmentType() != null) {
            AssessmentType assessmentType = resolveAssessmentType(request.getAssessmentType());
            matrix.setAssessmentType(assessmentType);
            Long gradeId = matrix.getGrade() != null ? matrix.getGrade().getGradeId() : null;
            // Use existing matrix's createdById for validation
            Long creatorId = matrix.getCreatedById();
            ensureUniqueActivePerScope(gradeId, assessmentType, matrix.getId(), creatorId);
        }

        Matrix updatedMatrix = matrixRepository.save(matrix);
        log.info(MatrixConstant.LOG_SUCCESS_UPDATE_MATRIX, id);
        return toResponse(updatedMatrix);
    }

    @Override
    public void delete(Long id) {
        log.info(MatrixConstant.LOG_INFO_DELETING_MATRIX, id);

        Matrix matrix = getMatrixEntityById(id);
        // Check access permission
        checkMatrixAccessPermission(matrix);
        matrix.setDeleted(true);
        matrixRepository.save(matrix);

        log.info(MatrixConstant.LOG_SUCCESS_DELETE_MATRIX, id);
    }

    @Override
    public MatrixResponse restore(Long id) {
        log.info(MatrixConstant.LOG_INFO_RESTORING_MATRIX, id);

        Matrix matrix = getMatrixEntityById(id);
        // Check access permission
        checkMatrixAccessPermission(matrix);
        if (!matrix.isDeleted()) {
            log.warn(MatrixConstant.LOG_FAILED_RESTORE_MATRIX, id);
            throw new IllegalStateException(MatrixConstant.MESSAGE_FAILED_RESTORE_MATRIX);
        }
        matrix.setDeleted(false);
        Matrix restoredMatrix = matrixRepository.save(matrix);

        log.info(MatrixConstant.LOG_SUCCESS_RESTORE_MATRIX, id);
        return toResponse(restoredMatrix);
    }

    @Override
    public PageResponse<MatrixResponse> search(String keyword, Long gradeId, Pageable pageable) {
        Account currentAccount = getCurrentAccount();
        if (currentAccount == null) {
            return PageResponse.<MatrixResponse>builder()
                    .data(List.of())
                    .page(0)
                    .size(pageable.getPageSize())
                    .totalElements(0)
                    .totalPages(0)
                    .last(true)
                    .build();
        }

        Specification<Matrix> spec = Specification.allOf(MatrixSpecification.notDeleted());
        
        // TEACHER can only see their own matrices
        if (!isAdmin(currentAccount)) {
            spec = spec.and((root, query, cb) -> 
                cb.equal(root.get("createdById"), currentAccount.getId())
            );
        }
        
        if (keyword != null && !keyword.isBlank()) {
            spec = spec.and(MatrixSpecification.nameLike(keyword));
        }
        if (gradeId != null) {
            spec = spec.and(MatrixSpecification.hasGradeId(gradeId));
        }
        Page<Matrix> page = matrixRepository.findAll(spec, pageable);
        List<MatrixResponse> data = page.getContent().stream().map(this::toResponse).toList();
        return PageResponse.<MatrixResponse>builder()
                .data(data)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    @Override
    public MatrixResponse createWithDetails(MatrixWithDetailsRequest request) {
        log.info("Creating matrix with details: {}", request.getName());

        // Validate grade
        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });

        // Validate percentage nếu có
        if (request.getPercentage() != null) {
            validatePercentage(request.getPercentage());
        }

        // Get current account to set createdById
        Account currentAccount = getCurrentAccount();

        // Tạo matrix entity
        Matrix matrix = Matrix.builder()
                .grade(grade)
                .name(request.getName())
                .totalQuestions(request.getTotalQuestions())
                .percentage(request.getPercentage() != null ? toEntityPercentage(request.getPercentage()) : null)
                .build();
        
        // Note: createWithDetails doesn't set assessmentType, so no uniqueness validation needed here
        // If assessmentType is needed, it should be added to MatrixWithDetailsRequest

        // Tạo các matrix details
        List<MatrixDetail> matrixDetails = request.getDetails().stream()
                .map(detailRequest -> {
                    // Validate và lấy topics
                    List<Topic> topics = detailRequest.getTopicIds().stream()
                            .map(topicId -> topicRepository.findById(topicId)
                                    .orElseThrow(() -> new ResourceNotFoundException(
                                            String.format("Không tìm thấy chủ đề với ID: %d", topicId))))
                            .collect(Collectors.toList());

                    // Validate và lấy level
                    Level level = levelRepository.findById(detailRequest.getLevelId())
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    String.format("Không tìm thấy mức độ với ID: %d", detailRequest.getLevelId())));

                    // Xác định questionType từ enum (nếu có)
                    QuestionTypeEnums questionType = resolveQuestionType(detailRequest.getQuestionTypeId());

                    // Lấy skill nếu có
                    Skill skill = null;
                    if (detailRequest.getSkillId() != null) {
                        skill = skillRepository.findById(detailRequest.getSkillId())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                        String.format("Không tìm thấy kỹ năng với ID: %d", detailRequest.getSkillId())));
                    }

                    // Tạo MatrixDetail
                    return MatrixDetail.builder()
                            .matrix(matrix)
                            .topics(topics)
                            .level(level)
                            .questionType(questionType)
                            .skill(skill)
                            .quantity(detailRequest.getQuantity())
                            .build();
                })
                .collect(Collectors.toList());

        // Set details vào matrix
        matrix.setDetails(matrixDetails);

        // Set createdById from current user (already fetched above)
        if (currentAccount != null) {
            matrix.setCreatedById(currentAccount.getId());
        }

        // Lưu matrix (cascade sẽ tự động lưu details)
        Matrix savedMatrix = matrixRepository.save(matrix);
        log.info("Successfully created matrix with {} details. Matrix ID: {}", matrixDetails.size(), savedMatrix.getId());

        return toResponseWithDetails(savedMatrix);
    }

    private Matrix getMatrixEntityById(Long id) {
        return matrixRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(MatrixConstant.LOG_FAILED_MATRIX_NOT_FOUND, id);
                    return new ResourceNotFoundException(MatrixConstant.MESSAGE_FAILED_MATRIX_NOT_FOUND);
                });
    }

    /**
     * Get matrix entity with details eagerly loaded for export operations
     */
    private Matrix getMatrixEntityByIdWithDetails(Long id) {
        Matrix matrix = getMatrixEntityById(id);
        // Initialize lazy-loaded details collection
        if (matrix.getDetails() != null) {
            matrix.getDetails().size(); // Force initialization
            // Also initialize nested collections (topics, etc.)
            matrix.getDetails().forEach(detail -> {
                if (detail.getTopics() != null) {
                    detail.getTopics().size(); // Force initialization
                }
            });
        }
       
        return matrix;
    }

    private MatrixResponse toResponse(Matrix matrix) {
        return MatrixResponse.builder()
                .id(matrix.getId())
                .gradeId(matrix.getGrade() != null ? matrix.getGrade().getGradeId() : null)
                .gradeName(matrix.getGrade() != null ? matrix.getGrade().getGradeName() : null)
                .name(matrix.getName())
                .assessmentType(matrix.getAssessmentType() != null ? matrix.getAssessmentType().name() : null)
                .assessmentTypeLabel(matrix.getAssessmentType() != null ? matrix.getAssessmentType().getDisplayName() : null)
                .totalQuestions(matrix.getTotalQuestions())
                .percentage(matrix.getPercentage() != null ? toResponsePercentage(matrix.getPercentage()) : null)
                .details(null)
                .isDeleted(matrix.isDeleted())
                .isActive(matrix.isActive())
                .createdAt(matrix.getCreatedAt())
                .updatedAt(matrix.getUpdatedAt())
                .createdBy(matrix.getCreatedBy())
                .updatedBy(matrix.getUpdatedBy())
                .build();
    }

    /**
     * Convert Matrix entity to Response kèm theo details
     */
    private MatrixResponse toResponseWithDetails(Matrix matrix) {
        List<MatrixDetailResponse> detailResponses = matrix.getDetails().stream()
                .filter(detail -> !detail.isDeleted())
                .map(this::toMatrixDetailResponse)
                .toList();

        return MatrixResponse.builder()
                .id(matrix.getId())
                .gradeId(matrix.getGrade() != null ? matrix.getGrade().getGradeId() : null)
                .gradeName(matrix.getGrade() != null ? matrix.getGrade().getGradeName() : null)
                .name(matrix.getName())
                .assessmentType(matrix.getAssessmentType() != null ? matrix.getAssessmentType().name() : null)
                .assessmentTypeLabel(matrix.getAssessmentType() != null ? matrix.getAssessmentType().getDisplayName() : null)
                .totalQuestions(matrix.getTotalQuestions())
                .percentage(matrix.getPercentage() != null ? toResponsePercentage(matrix.getPercentage()) : null)
                .details(detailResponses)
                .isDeleted(matrix.isDeleted())
                .isActive(matrix.isActive())
                .createdBy(matrix.getCreatedBy())
                .updatedBy(matrix.getUpdatedBy())
                .createdAt(matrix.getCreatedAt())
                .updatedAt(matrix.getUpdatedAt())
                .build();
    }

    /**
     * Convert MatrixDetail entity to Response
     */
    private MatrixDetailResponse toMatrixDetailResponse(MatrixDetail matrixDetail) {
        List<MatrixDetailResponse.TopicInfo> topicInfos = matrixDetail.getTopics().stream()
                .map(this::toTopicInfo)
                .toList();

        return MatrixDetailResponse.builder()
                .id(matrixDetail.getId())
                .matrixId(matrixDetail.getMatrix() != null ? matrixDetail.getMatrix().getId() : null)
                .matrixName(matrixDetail.getMatrix() != null ? matrixDetail.getMatrix().getName() : null)
                .topics(topicInfos)
                .levelId(matrixDetail.getLevel() != null ? matrixDetail.getLevel().getId() : null)
                .levelName(matrixDetail.getLevel() != null ? matrixDetail.getLevel().getName() : null)
                .questionTypeId(matrixDetail.getQuestionType() != null ? matrixDetail.getQuestionType().getId() : null)
                .questionType(matrixDetail.getQuestionType() != null ? matrixDetail.getQuestionType().name() : null)
                .questionTypeName(getQuestionTypeDisplayName(matrixDetail.getQuestionType()))
                .skillId(matrixDetail.getSkill() != null ? matrixDetail.getSkill().getId() : null)
                .skillName(matrixDetail.getSkill() != null ? matrixDetail.getSkill().getDisplayName() : null)
                .quantity(matrixDetail.getQuantity())
                .build();
    }

    private MatrixDetailResponse.TopicInfo toTopicInfo(Topic topic) {
        if (topic == null) {
            return MatrixDetailResponse.TopicInfo.builder()
                    .topicId(null)
                    .topicName("Chưa rõ chủ đề")
                    .lessons(List.of())
                    .build();
        }

        List<MatrixDetailResponse.LessonInfo> lessonInfos = topic.getLessons() != null
                ? topic.getLessons().stream()
                .filter(lesson -> lesson != null && !lesson.isDeleted())
                .map(lesson -> MatrixDetailResponse.LessonInfo.builder()
                        .lessonId(lesson.getId())
                        .lessonName(lesson.getLessonName())
                        .lessonOrder(lesson.getLessonOrder())
                        .build())
                .toList()
                : List.of();

        return MatrixDetailResponse.TopicInfo.builder()
                .topicId(topic.getId())
                .topicName(topic.getTopicName())
                .lessons(lessonInfos)
                .build();
    }

    private QuestionTypeEnums resolveQuestionType(Long questionTypeId) {
        if (questionTypeId == null || questionTypeId <= 0) {
            return null;
        }
        try {
            return QuestionTypeEnums.fromId(questionTypeId);
        } catch (IllegalArgumentException ex) {
            throw new EntityValidationException(ex.getMessage());
        }
    }

    private Long toQuestionTypeId(QuestionTypeEnums questionType) {
        if (questionType == null) {
            return null;
        }
        return questionType.getId();
    }

    private String getQuestionTypeDisplayName(QuestionTypeEnums questionType) {
        if (questionType == null) {
            return null;
        }
        return questionType.getDisplayName();
    }

    /**
     * Tự động tính toán % Cơ bản và % Nâng cao từ các mức độ nhận thức
     * - % Cơ bản = % Nhận biết + % Thông hiểu
     * - % Nâng cao = % Vận dụng + % Vận dụng cao
     */
    private void autoCalculateGroupPercentages(MatrixPercentageRequest percentage) {
        if (percentage == null) {
            return;
        }

        // Tính % Cơ bản = Nhận biết + Thông hiểu
        double calculatedBasic = (percentage.getPercentageRecognition() != null ? percentage.getPercentageRecognition() : 0.0) +
                (percentage.getPercentageUnderstanding() != null ? percentage.getPercentageUnderstanding() : 0.0);
        percentage.setPercentageBasic(calculatedBasic);

        // Tính % Nâng cao = Vận dụng + Vận dụng cao
        double calculatedAdvanced = (percentage.getPercentageApplication() != null ? percentage.getPercentageApplication() : 0.0) +
                (percentage.getPercentageHighApplication() != null ? percentage.getPercentageHighApplication() : 0.0);
        percentage.setPercentageAdvanced(calculatedAdvanced);

        log.debug("Auto-calculated group percentages: Basic={}%, Advanced={}%", calculatedBasic, calculatedAdvanced);
    }

    /**
     * Validate tỉ lệ % đảm bảo tổng = 100%
     */
    private void validatePercentage(MatrixPercentageRequest percentage) {
        if (percentage == null) {
            return;
        }

        // Validate tổng % theo Skill
        double totalSkillPercentage = (percentage.getPercentageReading() != null ? percentage.getPercentageReading() : 0.0) +
                (percentage.getPercentageWriting() != null ? percentage.getPercentageWriting() : 0.0);

        if (Math.abs(totalSkillPercentage - 100.0) > 0.01) {
            throw new EntityValidationException(
                    String.format("Tổng tỉ lệ % theo Kỹ năng phải bằng 100%%. Hiện tại: %.2f%%", totalSkillPercentage)
            );
        }

        // Validate tổng % theo Level
        double totalLevelPercentage = (percentage.getPercentageRecognition() != null ? percentage.getPercentageRecognition() : 0.0) +
                (percentage.getPercentageUnderstanding() != null ? percentage.getPercentageUnderstanding() : 0.0) +
                (percentage.getPercentageApplication() != null ? percentage.getPercentageApplication() : 0.0) +
                (percentage.getPercentageHighApplication() != null ? percentage.getPercentageHighApplication() : 0.0);

        if (Math.abs(totalLevelPercentage - 100.0) > 0.01) {
            throw new EntityValidationException(
                    String.format("Tổng tỉ lệ % theo Mức độ nhận thức phải bằng 100%%. Hiện tại: %.2f%%", totalLevelPercentage)
            );
        }

        // Validate tổng % theo Nhóm độ khó (Cơ bản + Nâng cao)
        double totalDifficultyPercentage = (percentage.getPercentageBasic() != null ? percentage.getPercentageBasic() : 0.0) +
                (percentage.getPercentageAdvanced() != null ? percentage.getPercentageAdvanced() : 0.0);

        if (Math.abs(totalDifficultyPercentage - 100.0) > 0.01) {
            throw new EntityValidationException(
                    String.format("Tổng tỉ lệ %% theo Nhóm độ khó phải bằng 100%%. Hiện tại: %.2f%%", totalDifficultyPercentage)
            );
        }

        // Validate logic: % Cơ bản phải bằng % Nhận biết + % Thông hiểu
        double calculatedBasic = (percentage.getPercentageRecognition() != null ? percentage.getPercentageRecognition() : 0.0) +
                (percentage.getPercentageUnderstanding() != null ? percentage.getPercentageUnderstanding() : 0.0);

        if (percentage.getPercentageBasic() != null && Math.abs(percentage.getPercentageBasic() - calculatedBasic) > 0.01) {
            throw new EntityValidationException(
                    String.format("Tỉ lệ %% Cơ bản (%.2f%%) phải bằng tổng Nhận biết + Thông hiểu (%.2f%%)",
                            percentage.getPercentageBasic(), calculatedBasic)
            );
        }

        // Validate logic: % Nâng cao phải bằng % Vận dụng + % Vận dụng cao
        double calculatedAdvanced = (percentage.getPercentageApplication() != null ? percentage.getPercentageApplication() : 0.0) +
                (percentage.getPercentageHighApplication() != null ? percentage.getPercentageHighApplication() : 0.0);

        if (percentage.getPercentageAdvanced() != null && Math.abs(percentage.getPercentageAdvanced() - calculatedAdvanced) > 0.01) {
            throw new EntityValidationException(
                    String.format("Tỉ lệ %% Nâng cao (%.2f%%) phải bằng tổng Vận dụng + Vận dụng cao (%.2f%%)",
                            percentage.getPercentageAdvanced(), calculatedAdvanced)
            );
        }
    }

    /**
     * Convert từ MatrixPercentageRequest (DTO) sang MatrixPercentage (Entity)
     */
    private MatrixPercentage toEntityPercentage(MatrixPercentageRequest request) {
        if (request == null) {
            return null;
        }

        return MatrixPercentage.builder()
                .percentageReading(request.getPercentageReading())
                .percentageWriting(request.getPercentageWriting())
                .percentageRecognition(request.getPercentageRecognition())
                .percentageUnderstanding(request.getPercentageUnderstanding())
                .percentageApplication(request.getPercentageApplication())
                .percentageHighApplication(request.getPercentageHighApplication())
                .percentageBasic(request.getPercentageBasic())
                .percentageAdvanced(request.getPercentageAdvanced())
                .totalScore(request.getTotalScore())
                .build();
    }

    /**
     * Convert từ MatrixPercentage (Entity) sang MatrixPercentageResponse (DTO)
     */
    private MatrixPercentageResponse toResponsePercentage(MatrixPercentage entity) {
        if (entity == null) {
            log.warn("MatrixPercentage entity is null, returning null response");
            return null;
        }

        MatrixPercentageResponse response = MatrixPercentageResponse.builder()
                .percentageReading(entity.getPercentageReading())
                .percentageWriting(entity.getPercentageWriting())
                .percentageRecognition(entity.getPercentageRecognition())
                .percentageUnderstanding(entity.getPercentageUnderstanding())
                .percentageApplication(entity.getPercentageApplication())
                .percentageHighApplication(entity.getPercentageHighApplication())
                .percentageBasic(entity.getPercentageBasic())
                .percentageAdvanced(entity.getPercentageAdvanced())
                .totalScore(entity.getTotalScore())
                .build();
        
        log.debug("Converted MatrixPercentage to Response: Reading={}, Writing={}, Recognition={}, Understanding={}", 
            response.getPercentageReading(), 
            response.getPercentageWriting(),
            response.getPercentageRecognition(),
            response.getPercentageUnderstanding());
        
        return response;
    }

    @Override
    public MatrixTableResponse getMatrixTable(Long matrixId) {
        log.info("Getting matrix table for matrix ID: {}", matrixId);

        Matrix matrix = getMatrixEntityById(matrixId);
        // Check access permission
        checkMatrixAccessPermission(matrix);

        // Lấy danh sách details đã được sắp xếp
        List<MatrixDetail> details = matrix.getDetails().stream()
                .filter(detail -> !detail.isDeleted())
                .collect(Collectors.toList());

        // Lấy danh sách levels duy nhất và sắp xếp theo order
        List<MatrixTableResponse.LevelColumn> levels = details.stream()
                .map(MatrixDetail::getLevel)
                .distinct()
                .sorted((l1, l2) -> Integer.compare(l1.getDisplayOrder(), l2.getDisplayOrder()))
                .map(level -> MatrixTableResponse.LevelColumn.builder()
                        .levelId(level.getId())
                        .levelName(level.getName())
                        .order(level.getDisplayOrder())
                        .build())
                .collect(Collectors.toList());

        // Nhóm details theo skill
        Map<Skill, List<MatrixDetail>> detailsBySkill = details.stream()
                .collect(Collectors.groupingBy(MatrixDetail::getSkill));

        // Tạo các hàng trong ma trận
        List<MatrixTableResponse.MatrixRow> rows = new ArrayList<>();
        int rowNumber = 1;

        for (Map.Entry<Skill, List<MatrixDetail>> entry : detailsBySkill.entrySet()) {
            Skill skill = entry.getKey();
            List<MatrixDetail> skillDetails = entry.getValue();

            // Lấy danh sách topics từ skill này
            List<MatrixTableResponse.TopicInfo> topicInfos = skillDetails.stream()
                    .flatMap(detail -> detail.getTopics().stream())
                    .distinct()
                    .map(topic -> MatrixTableResponse.TopicInfo.builder()
                            .topicId(topic.getId())
                            .topicName(topic.getTopicName())
                            .build())
                    .collect(Collectors.toList());

            String topicsDescription = topicInfos.stream()
                    .map(MatrixTableResponse.TopicInfo::getTopicName)
                    .collect(Collectors.joining(", "));

            // Tạo các ô cho hàng này
            List<MatrixTableResponse.MatrixCell> cells = new ArrayList<>();

            for (MatrixTableResponse.LevelColumn level : levels) {
                // Tìm detail cho level này với questionType = TN (Trắc nghiệm)
                MatrixDetail tnDetail = skillDetails.stream()
                        .filter(d -> d.getLevel().getId().equals(level.getLevelId())
                                && d.getQuestionType() == QuestionTypeEnums.MULTIPLE_CHOICE)
                        .findFirst()
                        .orElse(null);

                cells.add(MatrixTableResponse.MatrixCell.builder()
                        .levelId(level.getLevelId())
                        .levelName(level.getLevelName())
                        .questionTypeId(toQuestionTypeId(tnDetail != null ? tnDetail.getQuestionType() : null))
                        .questionTypeName(getQuestionTypeDisplayName(QuestionTypeEnums.MULTIPLE_CHOICE))
                        .questionTypeCode("TN")
                        .quantity(tnDetail != null ? tnDetail.getQuantity() : 0)
                        .matrixDetailId(tnDetail != null ? tnDetail.getId() : null)
                        .build());

                // Tìm detail cho level này với questionType = TL (Tự luận)
                MatrixDetail tlDetail = skillDetails.stream()
                        .filter(d -> d.getLevel().getId().equals(level.getLevelId())
                                && d.getQuestionType() == QuestionTypeEnums.ESSAY)
                        .findFirst()
                        .orElse(null);

                cells.add(MatrixTableResponse.MatrixCell.builder()
                        .levelId(level.getLevelId())
                        .levelName(level.getLevelName())
                        .questionTypeId(toQuestionTypeId(tlDetail != null ? tlDetail.getQuestionType() : null))
                        .questionTypeName(getQuestionTypeDisplayName(QuestionTypeEnums.ESSAY))
                        .questionTypeCode("TL")
                        .quantity(tlDetail != null ? tlDetail.getQuantity() : 0)
                        .matrixDetailId(tlDetail != null ? tlDetail.getId() : null)
                        .build());
            }

            // Tính tổng số câu hỏi của hàng
            int rowTotal = cells.stream()
                    .mapToInt(MatrixTableResponse.MatrixCell::getQuantity)
                    .sum();

            rows.add(MatrixTableResponse.MatrixRow.builder()
                    .rowNumber(rowNumber++)
                    .skillId(skill != null ? skill.getId() : null)
                    .skillName(skill != null ? skill.getDisplayName() : null)
                    .topics(topicInfos)
                    .topicsDescription(topicsDescription)
                    .cells(cells)
                    .rowTotal(rowTotal)
                    .build());
        }

        // Tạo dòng tổng cuối cùng
        List<MatrixTableResponse.LevelSummary> levelSummaries = new ArrayList<>();
        int grandTotal = 0;

        for (MatrixTableResponse.LevelColumn level : levels) {
            int tnCount = details.stream()
                    .filter(d -> d.getLevel().getId().equals(level.getLevelId())
                            && d.getQuestionType() == QuestionTypeEnums.MULTIPLE_CHOICE)
                    .mapToInt(MatrixDetail::getQuantity)
                    .sum();

            int tlCount = details.stream()
                    .filter(d -> d.getLevel().getId().equals(level.getLevelId())
                            && d.getQuestionType() == QuestionTypeEnums.ESSAY)
                    .mapToInt(MatrixDetail::getQuantity)
                    .sum();

            int levelTotal = tnCount + tlCount;
            grandTotal += levelTotal;

            double percentage = matrix.getTotalQuestions() != null && matrix.getTotalQuestions() > 0
                    ? (levelTotal * 100.0 / matrix.getTotalQuestions())
                    : 0.0;

            levelSummaries.add(MatrixTableResponse.LevelSummary.builder()
                    .levelId(level.getLevelId())
                    .levelName(level.getLevelName())
                    .multipleChoiceCount(tnCount)
                    .essayCount(tlCount)
                    .levelTotal(levelTotal)
                    .percentage(percentage)
                    .build());
        }

        MatrixTableResponse.MatrixSummaryRow summary = MatrixTableResponse.MatrixSummaryRow.builder()
                .levelSummaries(levelSummaries)
                .grandTotal(grandTotal)
                .build();

        return MatrixTableResponse.builder()
                .matrixId(matrix.getId())
                .matrixName(matrix.getName())
                .gradeId(matrix.getGrade() != null ? matrix.getGrade().getGradeId() : null)
                .gradeName(matrix.getGrade() != null ? matrix.getGrade().getGradeName() : null)
                .assessmentType(matrix.getAssessmentType() != null ? matrix.getAssessmentType().name() : null)
                .assessmentTypeLabel(matrix.getAssessmentType() != null ? matrix.getAssessmentType().getDisplayName() : null)
                .totalQuestions(matrix.getTotalQuestions())
                .percentage(matrix.getPercentage() != null ? toResponsePercentage(matrix.getPercentage()) : null)
                .levels(levels)
                .rows(rows)
                .summary(summary)
                .build();
    }

    private AssessmentType resolveAssessmentType(String rawAssessmentType) {
        if (rawAssessmentType == null || rawAssessmentType.isBlank()) {
            throw new IllegalArgumentException("assessmentType không được để trống. Vui lòng chọn loại bài kiểm tra phù hợp.");
        }
        return AssessmentType.fromString(rawAssessmentType);
    }

    @Override
    public List<MatrixResponse> getByCreatorId(Long creatorId) {
        log.info("Getting matrices by creator ID: {}", creatorId);
        List<Matrix> matrices = matrixRepository.findByCreatedByIdAndIsDeletedFalse(creatorId);
        return matrices.stream()
                .map(this::toResponse)
                .toList();
    }

    private Account getCurrentAccount() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null) {
                return null;
            }

            Object principal = authentication.getPrincipal();
            if (!(principal instanceof CustomUserDetails customUserDetails)) {
                return null;
            }

            Account account = customUserDetails.getAccount();
            if (account == null) {
                return null;
            }

            return accountRepository.findById(account.getId())
                    .orElse(null);
        } catch (Exception e) {
            log.warn("Failed to get current account: {}", e.getMessage());
            return null;
        }
    }
}
