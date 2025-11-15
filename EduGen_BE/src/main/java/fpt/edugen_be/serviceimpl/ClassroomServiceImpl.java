package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.ClassroomConstant;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.dto.request.ClassroomAddStudentRequest;
import fpt.edugen_be.dto.request.ClassroomCreateRequest;
import fpt.edugen_be.dto.request.ClassroomJoinRequest;
import fpt.edugen_be.dto.request.ClassroomUpdateRequest;
import fpt.edugen_be.dto.response.ClassEnrollmentResponse;
import fpt.edugen_be.dto.response.ClassroomDetailResponse;
import fpt.edugen_be.dto.response.ClassroomResponse;
import fpt.edugen_be.dto.response.ClassroomSummaryResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.ClassEnrollment;
import fpt.edugen_be.entity.Classroom;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.enums.ClassEnrollmentStatus;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.exception.ForbiddenException;
import fpt.edugen_be.exception.IllegalArgumentException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.exception.ResourceAlreadyExistsException;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.ClassEnrollmentRepository;
import fpt.edugen_be.repository.ClassroomRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.service.ClassroomService;
import fpt.edugen_be.service.ExamService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class ClassroomServiceImpl implements ClassroomService {

    private final ClassroomRepository classroomRepository;
    private final ClassEnrollmentRepository classEnrollmentRepository;
    private final AccountRepository accountRepository;
    private final GradeRepository gradeRepository;
    private final PasswordEncoder passwordEncoder;
    private final ExamService examService;

    @Override
    public ClassroomResponse createClassroom(ClassroomCreateRequest request) {
        Account currentUser = getCurrentAccount();
        validateTeacher(currentUser);

        Grade grade = getActiveGrade(request.getGradeId());

        // Kiểm tra tên lớp đã tồn tại chưa
        String className = request.getName().trim();
        Optional<Classroom> existingClassroom = classroomRepository.findByNameAndIsDeletedFalse(className);
        if (existingClassroom.isPresent()) {
            throw new ResourceAlreadyExistsException(ClassroomConstant.MESSAGE_FAILED_CLASSROOM_NAME_EXISTS);
        }

        // Xác định giáo viên cho lớp học
        Account teacher = currentUser;
        if (request.getTeacherId() != null) {
            // Nếu admin chỉ định giáo viên
            if (RoleEnum.ADMIN.name().equalsIgnoreCase(currentUser.getRole().getRoleName())) {
                teacher = accountRepository.findById(request.getTeacherId())
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giáo viên với ID: " + request.getTeacherId()));
                
                // Kiểm tra giáo viên có phải là TEACHER không
                if (!RoleEnum.TEACHER.name().equalsIgnoreCase(teacher.getRole().getRoleName())) {
                    throw new IllegalArgumentException("Tài khoản được chọn không phải là giáo viên");
                }
                
                // Kiểm tra giáo viên không bị xóa
                if (teacher.isDeleted()) {
                    throw new ResourceNotFoundException("Giáo viên đã bị xóa");
                }
            } else {
                // Teacher không được chỉ định giáo viên khác
                throw new ForbiddenException("Chỉ admin mới được chỉ định giáo viên cho lớp học");
            }
        }

        Classroom classroom = Classroom.builder()
                .name(className)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .teacher(teacher)
                .grade(grade)
                .maxStudents(request.getMaxStudents())
                .build();
        classroom.setDeleted(false);
        classroom.setActive(true);
        classroom.setStudentsCount(0);

        Classroom saved = classroomRepository.save(classroom);
        log.info(ClassroomConstant.LOG_CLASSROOM_CREATED, saved.getId());
        
        // Auto-sync exam-classroom mappings for the grade when new classroom is created
        if (saved.getGrade() != null && saved.getGrade().getGradeId() != null) {
            try {
                examService.syncExamClassroomMappingsForGrade(saved.getGrade().getGradeId());
                log.debug("Synced exam-classroom mappings for grade {} after creating classroom {}", 
                        saved.getGrade().getGradeId(), saved.getId());
            } catch (Exception e) {
                log.warn("Failed to sync exam-classroom mappings for grade {}: {}", 
                        saved.getGrade().getGradeId(), e.getMessage());
                // Don't fail classroom creation if sync fails
            }
        }
        
        return toResponse(saved);
    }

    @Override
    public ClassroomResponse updateClassroom(Long id, ClassroomUpdateRequest request) {
        Account currentUser = getCurrentAccount();
        Classroom classroom = getClassroomForTeacher(id, currentUser);

        if (StringUtils.hasText(request.getName())) {
            String newClassName = request.getName().trim();
            // Kiểm tra tên lớp đã tồn tại chưa (trừ lớp hiện tại đang được cập nhật)
            Optional<Classroom> existingClassroom = classroomRepository.findByNameAndIsDeletedFalse(newClassName);
            if (existingClassroom.isPresent() && !existingClassroom.get().getId().equals(classroom.getId())) {
                throw new ResourceAlreadyExistsException(ClassroomConstant.MESSAGE_FAILED_CLASSROOM_NAME_EXISTS);
            }
            classroom.setName(newClassName);
        }

        if (StringUtils.hasText(request.getPassword())) {
            classroom.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }

        if (request.getMaxStudents() != null) {
            int currentStudents = Optional.ofNullable(classroom.getStudentsCount()).orElse(0);
            if (request.getMaxStudents() < currentStudents) {
                throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_MAX_STUDENTS_EXCEEDED);
            }
            classroom.setMaxStudents(request.getMaxStudents());
        }

        Long oldGradeId = classroom.getGrade() != null ? classroom.getGrade().getGradeId() : null;
        
        if (request.getGradeId() != null) {
            Grade grade = getActiveGrade(request.getGradeId());
            classroom.setGrade(grade);
        }

        Classroom saved = classroomRepository.save(classroom);
        log.info(ClassroomConstant.LOG_CLASSROOM_UPDATED, saved.getId());
        
        // Auto-sync exam-classroom mappings if grade changed
        Long newGradeId = saved.getGrade() != null ? saved.getGrade().getGradeId() : null;
        if (newGradeId != null && !newGradeId.equals(oldGradeId)) {
            try {
                // Sync for new grade
                examService.syncExamClassroomMappingsForGrade(newGradeId);
                log.debug("Synced exam-classroom mappings for grade {} after updating classroom {}", 
                        newGradeId, saved.getId());
                
                // Also sync for old grade if it was changed
                if (oldGradeId != null) {
                    examService.syncExamClassroomMappingsForGrade(oldGradeId);
                    log.debug("Synced exam-classroom mappings for old grade {} after updating classroom {}", 
                            oldGradeId, saved.getId());
                }
            } catch (Exception e) {
                log.warn("Failed to sync exam-classroom mappings after updating classroom {}: {}", 
                        saved.getId(), e.getMessage());
                // Don't fail classroom update if sync fails
            }
        }
        
        return toResponse(saved);
    }

    @Override
    public void deleteClassroom(Long id) {
        Account currentUser = getCurrentAccount();
        Classroom classroom = getClassroomForTeacher(id, currentUser);

        classroom.setDeleted(true);
        classroom.setActive(false);
        classroomRepository.save(classroom);
        log.info(ClassroomConstant.LOG_CLASSROOM_DELETED, id);
    }

    @Override
    public List<ClassroomResponse> getTeacherClassrooms() {
        Account currentUser = getCurrentAccount();
        validateTeacher(currentUser);

        // Admin có thể xem tất cả lớp học, giáo viên chỉ xem lớp học của mình
        List<Classroom> classrooms;
        if (RoleEnum.ADMIN.name().equalsIgnoreCase(currentUser.getRole().getRoleName())) {
            // Admin xem tất cả lớp học
            classrooms = classroomRepository.findAllByIsDeletedFalse().stream()
                    .sorted(Comparator
                            .comparing((Classroom c) -> c.getGrade() != null ? c.getGrade().getGradeLevel() : Integer.MAX_VALUE)
                            .thenComparing(Classroom::getName))
                    .toList();
        } else {
            // Giáo viên chỉ xem lớp học của mình
            classrooms = classroomRepository.findByTeacher_IdAndIsDeletedFalse(currentUser.getId()).stream()
                    .sorted(Comparator
                            .comparing((Classroom c) -> c.getGrade() != null ? c.getGrade().getGradeLevel() : Integer.MAX_VALUE)
                            .thenComparing(Classroom::getName))
                    .toList();
        }

        return classrooms.stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public ClassroomDetailResponse getClassroomDetail(Long id) {
        Account currentUser = getCurrentAccount();
        Classroom classroom = getClassroomForTeacher(id, currentUser);

        List<ClassEnrollmentResponse> enrollments = classEnrollmentRepository
                .findByClassroom_IdAndIsDeletedFalse(classroom.getId()).stream()
                .map(this::toEnrollmentResponse)
                .toList();

        return ClassroomDetailResponse.builder()
                .id(classroom.getId())
                .name(classroom.getName())
                .teacherId(classroom.getTeacher().getId())
                .teacherUsername(classroom.getTeacher().getUsername())
                .gradeId(classroom.getGrade() != null ? classroom.getGrade().getGradeId() : null)
                .gradeName(classroom.getGrade() != null ? classroom.getGrade().getGradeName() : null)
                .maxStudents(classroom.getMaxStudents())
                .studentsCount(classroom.getStudentsCount())
                .enrollments(enrollments)
                .build();
    }

    @Override
    public List<ClassroomSummaryResponse> searchClassrooms(String keyword) {
        // Yêu cầu keyword phải có ít nhất 2 ký tự để tìm kiếm
        if (!StringUtils.hasText(keyword) || keyword.trim().length() < 2) {
            return List.of();
        }

        String trimmedKeyword = keyword.trim();
        List<Classroom> classrooms = classroomRepository
                .findByIsDeletedFalseAndIsActiveTrueAndNameContainingIgnoreCase(trimmedKeyword);

        return classrooms.stream()
                .sorted(Comparator.comparing(Classroom::getName, String.CASE_INSENSITIVE_ORDER))
                .map(this::toSummaryResponse)
                .toList();
    }

    @Override
    public void joinClassroom(Long classroomId, ClassroomJoinRequest request) {
        Account currentUser = getCurrentAccount();
        validateStudent(currentUser);

        Classroom classroom = classroomRepository.findByIdAndIsDeletedFalse(classroomId)
                .orElseThrow(() -> new ResourceNotFoundException(ClassroomConstant.MESSAGE_FAILED_NOT_FOUND));

        if (!classroom.isActive()) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_CLASSROOM_INACTIVE);
        }

        if (!passwordEncoder.matches(request.getPassword(), classroom.getPasswordHash())) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_WRONG_PASSWORD);
        }

        Optional<ClassEnrollment> existingEnrollmentOpt =
                classEnrollmentRepository.findByClassroom_IdAndStudent_Id(classroom.getId(), currentUser.getId());

        if (existingEnrollmentOpt.isPresent() && !existingEnrollmentOpt.get().isDeleted()) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_ALREADY_JOINED);
        }

        // Kiểm tra xem học sinh đã tham gia lớp khác chưa
        checkStudentNotInAnotherClass(currentUser.getId(), classroom.getId());

        ensureClassroomHasCapacity(classroom);

        ClassEnrollment enrollment = existingEnrollmentOpt.orElseGet(() -> ClassEnrollment.builder()
                .classroom(classroom)
                .student(currentUser)
                .build());

        enrollment.setClassroom(classroom);
        enrollment.setStudent(currentUser);

        if (existingEnrollmentOpt.isEmpty() || enrollment.isDeleted()) {
            enrollment.setJoinedAt(LocalDateTime.now());
        }

        enrollment.setStatus(ClassEnrollmentStatus.ACTIVE);
        enrollment.setDeleted(false);
        enrollment.setActive(true);

        classEnrollmentRepository.save(enrollment);

        long updatedCount = classEnrollmentRepository.countByClassroom_IdAndIsDeletedFalse(classroom.getId());
        classroom.setStudentsCount((int) updatedCount);
        classroomRepository.save(classroom);

        log.info(ClassroomConstant.LOG_STUDENT_JOINED, currentUser.getId(), classroomId);
    }

    @Override
    public List<ClassroomResponse> getStudentClassrooms() {
        Account currentUser = getCurrentAccount();
        validateStudent(currentUser);

        return classEnrollmentRepository.findByStudent_IdAndIsDeletedFalse(currentUser.getId()).stream()
                .map(ClassEnrollment::getClassroom)
                .filter(classroom -> !classroom.isDeleted() && classroom.isActive())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public List<ClassEnrollmentResponse> getClassroomEnrollments(Long classroomId) {
        Account currentUser = getCurrentAccount();
        Classroom classroom = getClassroomForTeacher(classroomId, currentUser);

        return classEnrollmentRepository.findByClassroom_IdAndIsDeletedFalse(classroom.getId()).stream()
                .map(this::toEnrollmentResponse)
                .toList();
    }

    @Override
    public List<ClassEnrollmentResponse> getClassroomEnrollmentsForStudent(Long classroomId) {
        Account currentUser = getCurrentAccount();
        validateStudent(currentUser);

        Classroom classroom = classroomRepository.findByIdAndIsDeletedFalse(classroomId)
                .orElseThrow(() -> new ResourceNotFoundException(ClassroomConstant.MESSAGE_FAILED_NOT_FOUND));

        if (!classroom.isActive()) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_CLASSROOM_INACTIVE);
        }

        // Kiểm tra xem học sinh có tham gia lớp này không
        Optional<ClassEnrollment> enrollment = classEnrollmentRepository
                .findByClassroom_IdAndStudent_Id(classroomId, currentUser.getId());
        
        if (enrollment.isEmpty() || enrollment.get().isDeleted()) {
            throw new ForbiddenException("Bạn chưa tham gia lớp học này");
        }

        return classEnrollmentRepository.findByClassroom_IdAndIsDeletedFalse(classroomId).stream()
                .map(this::toEnrollmentResponse)
                .toList();
    }

    @Override
    public ClassEnrollmentResponse addStudentByEmail(Long classroomId, ClassroomAddStudentRequest request) {
        Account currentUser = getCurrentAccount();
        Classroom classroom = getClassroomForTeacher(classroomId, currentUser);

        String email = request.getEmail().trim();
        Account student = accountRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(ClassroomConstant.MESSAGE_FAILED_STUDENT_EMAIL_NOT_FOUND));

        if (student.getRole() == null ||
                !RoleEnum.STUDENT.name().equalsIgnoreCase(student.getRole().getRoleName())) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_NOT_STUDENT);
        }

        if (student.getId().equals(classroom.getTeacher().getId())) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_TEACHER_CANNOT_BE_STUDENT);
        }

        Optional<ClassEnrollment> existingEnrollmentOpt =
                classEnrollmentRepository.findByClassroom_IdAndStudent_Id(classroom.getId(), student.getId());

        if (existingEnrollmentOpt.isPresent() && !existingEnrollmentOpt.get().isDeleted()) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_STUDENT_ALREADY_IN_CLASS);
        }

        // Kiểm tra xem học sinh đã tham gia lớp khác chưa
        checkStudentNotInAnotherClass(student.getId(), classroom.getId());

        ensureClassroomHasCapacity(classroom);

        ClassEnrollment enrollment = existingEnrollmentOpt.orElseGet(() -> ClassEnrollment.builder()
                .classroom(classroom)
                .student(student)
                .build());

        enrollment.setClassroom(classroom);
        enrollment.setStudent(student);
        enrollment.setJoinedAt(LocalDateTime.now());
        enrollment.setStatus(ClassEnrollmentStatus.ACTIVE);
        enrollment.setDeleted(false);
        enrollment.setActive(true);

        ClassEnrollment saved = classEnrollmentRepository.save(enrollment);

        long updatedCount = classEnrollmentRepository.countByClassroom_IdAndIsDeletedFalse(classroom.getId());
        classroom.setStudentsCount((int) updatedCount);
        classroomRepository.save(classroom);

        log.info(ClassroomConstant.LOG_STUDENT_ADDED, currentUser.getId(), student.getId(), classroomId);
        return toEnrollmentResponse(saved);
    }

    @Override
    public void removeStudent(Long classroomId, Long studentId) {
        Account currentUser = getCurrentAccount();
        Classroom classroom = getClassroomForTeacher(classroomId, currentUser);

        ClassEnrollment enrollment = classEnrollmentRepository.findByClassroom_IdAndStudent_Id(classroom.getId(), studentId)
                .orElseThrow(() -> new ResourceNotFoundException(ClassroomConstant.MESSAGE_FAILED_STUDENT_NOT_FOUND));

        if (enrollment.isDeleted()) {
            throw new ResourceNotFoundException(ClassroomConstant.MESSAGE_FAILED_STUDENT_NOT_FOUND);
        }

        enrollment.setStatus(ClassEnrollmentStatus.REMOVED);
        enrollment.setDeleted(true);
        enrollment.setActive(false);
        classEnrollmentRepository.save(enrollment);

        long updatedCount = classEnrollmentRepository.countByClassroom_IdAndIsDeletedFalse(classroom.getId());
        classroom.setStudentsCount((int) updatedCount);
        classroomRepository.save(classroom);

        log.info(ClassroomConstant.LOG_STUDENT_REMOVED, currentUser.getId(), studentId, classroomId);
    }

    private Classroom getClassroomForTeacher(Long id, Account teacher) {
        Classroom classroom = classroomRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException(ClassroomConstant.MESSAGE_FAILED_NOT_FOUND));

        if (teacher.getRole() == null) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_UNAUTHORIZED);
        }

        String roleName = teacher.getRole().getRoleName();
        boolean isAdmin = RoleEnum.ADMIN.name().equalsIgnoreCase(roleName);

        if (!isAdmin && !classroom.getTeacher().getId().equals(teacher.getId())) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_UNAUTHORIZED);
        }

        return classroom;
    }

    private Account getCurrentAccount() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_UNAUTHORIZED);
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof CustomUserDetails customUserDetails)) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_UNAUTHORIZED);
        }

        Account account = customUserDetails.getAccount();
        if (account == null) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_UNAUTHORIZED);
        }

        return accountRepository.findById(account.getId())
                .orElseThrow(() -> new ResourceNotFoundException(ClassroomConstant.MESSAGE_FAILED_ACCOUNT_NOT_FOUND));
    }

    private void validateTeacher(Account account) {
        if (account.getRole() == null) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_NO_PERMISSION);
        }

        String roleName = account.getRole().getRoleName();
        if (!RoleEnum.TEACHER.name().equalsIgnoreCase(roleName) &&
                !RoleEnum.ADMIN.name().equalsIgnoreCase(roleName)) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_ONLY_TEACHER);
        }
    }

    private void validateStudent(Account account) {
        if (account.getRole() == null) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_NO_PERMISSION);
        }

        String roleName = account.getRole().getRoleName();
        if (!RoleEnum.STUDENT.name().equalsIgnoreCase(roleName)) {
            throw new ForbiddenException(ClassroomConstant.MESSAGE_FAILED_ONLY_STUDENT);
        }
    }

    private ClassroomResponse toResponse(Classroom classroom) {
        return ClassroomResponse.builder()
                .id(classroom.getId())
                .name(classroom.getName())
                .teacherName(classroom.getTeacher() != null ? classroom.getTeacher().getUsername() : null)
                .gradeId(classroom.getGrade() != null ? classroom.getGrade().getGradeId() : null)
                .gradeName(classroom.getGrade() != null ? classroom.getGrade().getGradeName() : null)
                .maxStudents(classroom.getMaxStudents())
                .studentsCount(classroom.getStudentsCount())
                .build();
    }

    private ClassroomSummaryResponse toSummaryResponse(Classroom classroom) {
        return ClassroomSummaryResponse.builder()
                .id(classroom.getId())
                .name(classroom.getName())
                .teacherName(classroom.getTeacher() != null ? classroom.getTeacher().getUsername() : null)
                .gradeId(classroom.getGrade() != null ? classroom.getGrade().getGradeId() : null)
                .gradeName(classroom.getGrade() != null ? classroom.getGrade().getGradeName() : null)
                .maxStudents(classroom.getMaxStudents())
                .studentsCount(classroom.getStudentsCount())
                .build();
    }

    private ClassEnrollmentResponse toEnrollmentResponse(ClassEnrollment enrollment) {
        Account student = enrollment.getStudent();
        return ClassEnrollmentResponse.builder()
                .id(enrollment.getId())
                .studentId(student != null ? student.getId() : null)
                .studentUsername(student != null ? student.getUsername() : null)
                .studentEmail(student != null ? student.getEmail() : null)
                .joinedAt(enrollment.getJoinedAt())
                .status(enrollment.getStatus())
                .build();
    }

    private Grade getActiveGrade(Long gradeId) {
        return gradeRepository.findById(gradeId)
                .filter(grade -> !grade.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_GRADE_NOT_FOUND));
    }

    @Override
    public List<ClassroomResponse> getClassroomsByStudentId(Long studentId) {
        Account currentUser = getCurrentAccount();
        // Chỉ admin mới có thể xem lớp học của học sinh khác
        if (!RoleEnum.ADMIN.name().equalsIgnoreCase(currentUser.getRole().getRoleName())) {
            throw new ForbiddenException("Chỉ admin mới được xem lớp học của học sinh khác");
        }

        // Kiểm tra học sinh có tồn tại không
        Account student = accountRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy học sinh với ID: " + studentId));

        if (!RoleEnum.STUDENT.name().equalsIgnoreCase(student.getRole().getRoleName())) {
            throw new IllegalArgumentException("Tài khoản không phải là học sinh");
        }

        return classEnrollmentRepository.findByStudent_IdAndIsDeletedFalse(studentId).stream()
                .map(ClassEnrollment::getClassroom)
                .filter(classroom -> !classroom.isDeleted() && classroom.isActive())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public List<ClassroomResponse> getClassroomsByTeacherId(Long teacherId) {
        Account currentUser = getCurrentAccount();
        // Chỉ admin mới có thể xem lớp học của giáo viên khác
        if (!RoleEnum.ADMIN.name().equalsIgnoreCase(currentUser.getRole().getRoleName())) {
            throw new ForbiddenException("Chỉ admin mới được xem lớp học của giáo viên khác");
        }

        // Kiểm tra giáo viên có tồn tại không
        Account teacher = accountRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giáo viên với ID: " + teacherId));

        if (!RoleEnum.TEACHER.name().equalsIgnoreCase(teacher.getRole().getRoleName())) {
            throw new IllegalArgumentException("Tài khoản không phải là giáo viên");
        }

        return classroomRepository.findByTeacher_IdAndIsDeletedFalse(teacherId).stream()
                .sorted(Comparator
                        .comparing((Classroom c) -> c.getGrade() != null ? c.getGrade().getGradeLevel() : Integer.MAX_VALUE)
                        .thenComparing(Classroom::getName))
                .map(this::toResponse)
                .toList();
    }

    private void checkStudentNotInAnotherClass(Long studentId, Long currentClassroomId) {
        List<ClassEnrollment> existingEnrollments = classEnrollmentRepository.findByStudent_IdAndIsDeletedFalse(studentId);
        
        // Kiểm tra xem có enrollment nào active trong lớp khác không
        boolean hasActiveEnrollmentInAnotherClass = existingEnrollments.stream()
                .anyMatch(enrollment -> {
                    Classroom enrolledClassroom = enrollment.getClassroom();
                    return enrolledClassroom != null 
                            && !enrolledClassroom.getId().equals(currentClassroomId)
                            && !enrolledClassroom.isDeleted()
                            && enrolledClassroom.isActive();
                });
        
        if (hasActiveEnrollmentInAnotherClass) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_STUDENT_ALREADY_IN_ANOTHER_CLASS);
        }
    }

    private void ensureClassroomHasCapacity(Classroom classroom) {
        Integer maxStudents = classroom.getMaxStudents();
        long currentCount = classEnrollmentRepository.countByClassroom_IdAndIsDeletedFalse(classroom.getId());
        if (maxStudents != null && currentCount >= maxStudents) {
            throw new IllegalArgumentException(ClassroomConstant.MESSAGE_FAILED_MAX_STUDENTS);
        }
    }
}

