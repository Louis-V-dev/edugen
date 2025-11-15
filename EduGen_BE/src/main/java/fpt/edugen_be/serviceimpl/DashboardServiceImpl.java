package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.DashboardConstant;
import fpt.edugen_be.dto.response.StudentSubmissionResponse;
import fpt.edugen_be.dto.response.dashboard.ChartDataPoint;
import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;
import fpt.edugen_be.dto.response.dashboard.RevenueReportResponse;
import fpt.edugen_be.dto.response.dashboard.TimeSeriesChartResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.Classroom;
import fpt.edugen_be.entity.Curriculum;
import fpt.edugen_be.entity.Exam;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Attempts;
import fpt.edugen_be.entity.ClassEnrollment;
import fpt.edugen_be.entity.LessonPlan;
import fpt.edugen_be.entity.Matrix;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.entity.Topic;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.AttemptStatus;
import fpt.edugen_be.enums.ChartFilterType;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.enums.SubmissionType;
import fpt.edugen_be.event.DashboardDataChangedEvent;
import fpt.edugen_be.exception.ForbiddenException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.AttemptsRepository;
import fpt.edugen_be.repository.ClassroomRepository;
import fpt.edugen_be.repository.CurriculumRepository;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.ClassEnrollmentRepository;
import fpt.edugen_be.repository.LessonPlanRepository;
import fpt.edugen_be.repository.LessonRepository;
import fpt.edugen_be.repository.MatrixDetailRepository;
import fpt.edugen_be.repository.MatrixRepository;
import fpt.edugen_be.repository.PassageRepository;
import fpt.edugen_be.repository.QuestionRepository;
import fpt.edugen_be.repository.StudentAnswerRepository;
import fpt.edugen_be.repository.TopicRepository;
import fpt.edugen_be.repository.WalletTransactionRepository;
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.entity.WalletTransaction;
import java.math.BigDecimal;
import fpt.edugen_be.security.CustomUserDetails;
import fpt.edugen_be.service.AccountService;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.service.LessonPlanService;
import fpt.edugen_be.service.QuestionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final LessonPlanService lessonPlanService;
    private final QuestionService questionService;
    private final AccountService accountService;
    private final ApplicationEventPublisher eventPublisher;

    // Repositories
    private final LessonPlanRepository lessonPlanRepository;
    private final QuestionRepository questionRepository;
    private final AccountRepository accountRepository;
    private final ClassEnrollmentRepository classEnrollmentRepository;
    private final AttemptsRepository attemptsRepository;
    private final ExamRepository examRepository;
    private final GradeRepository gradeRepository;
    private final TopicRepository topicRepository;
    private final ClassroomRepository classroomRepository;
    private final CurriculumRepository curriculumRepository;
    private final LevelRepository levelRepository;
    private final MatrixRepository matrixRepository;
    private final MatrixDetailRepository matrixDetailRepository;
    private final PassageRepository passageRepository;
    private final LessonRepository lessonRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final StudentAnswerRepository studentAnswerRepository;

    @Override
    public void triggerDashboardUpdate() {
        log.info(DashboardConstant.LOG_INFO_TRIGGERING_DASHBOARD_UPDATE);
        DashboardSummaryResponse summary = buildDashboardSummary();
        DashboardDataChangedEvent event = new DashboardDataChangedEvent(summary);
        eventPublisher.publishEvent(event);
        log.info(DashboardConstant.LOG_INFO_DASHBOARD_UPDATE_EVENT_PUBLISHED);
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        return buildDashboardSummary();
    }

    private DashboardSummaryResponse buildDashboardSummary() {
        // Existing statistics
        long totalLessonPlans = lessonPlanService.getTotalLessonPlans();
        long totalQuestions = questionService.getTotalQuestions();
        int activeUsers = accountService.getActiveUsers();
        double completionRate = lessonPlanService.getCompletionRate(totalLessonPlans);

        // Content Management Statistics
        long totalGrades = gradeRepository.findAll().stream()
                .filter(g -> !g.isDeleted())
                .count();
        long totalTopics = topicRepository.findAll().stream()
                .filter(t -> !t.isDeleted())
                .count();
        long totalClassrooms = classroomRepository.findAll().stream()
                .filter(c -> !c.isDeleted())
                .count();
        long totalCurriculums = curriculumRepository.findAll().stream()
                .filter(c -> !c.isDeleted())
                .count();
        long totalLevels = levelRepository.findAll().stream()
                .filter(l -> !l.isDeleted())
                .count();
        long totalMatrices = matrixRepository.findAll().stream()
                .filter(m -> !m.isDeleted())
                .count();
        long totalMatrixDetails = matrixDetailRepository.findAll().stream()
                .filter(md -> !md.isDeleted())
                .count();
        long totalExams = examRepository.findAll().stream()
                .filter(e -> !e.isDeleted())
                .count();
        long totalPassages = passageRepository.findAll().stream()
                .filter(p -> !p.isDeleted())
                .count();
        long totalLessons = lessonRepository.findAll().stream()
                .filter(l -> !l.isDeleted())
                .count();

        // User Management Statistics
        long totalTeachers = accountRepository.findByRoleRoleNameAndIsDeletedFalse(RoleEnum.TEACHER.name()).size();
        long totalStudents = accountRepository.findByRoleRoleNameAndIsDeletedFalse(RoleEnum.STUDENT.name()).size();

        // Transaction & Activity Statistics
        long totalWalletTransactions = walletTransactionRepository.findAll().stream()
                .filter(wt -> !wt.isDeleted())
                .count();
        long totalExamAttempts = attemptsRepository.findAll().stream()
                .filter(a -> !a.isDeleted())
                .count();
        long totalStudentAnswers = studentAnswerRepository.findAll().stream()
                .filter(sa -> !sa.isDeleted())
                .count();

        return DashboardSummaryResponse.builder()
                .totalLessonPlans(totalLessonPlans)
                .totalQuestions(totalQuestions)
                .activeUsers(activeUsers)
                .completionRate(completionRate)
                .totalGrades(totalGrades)
                .totalTopics(totalTopics)
                .totalClassrooms(totalClassrooms)
                .totalCurriculums(totalCurriculums)
                .totalLevels(totalLevels)
                .totalMatrices(totalMatrices)
                .totalMatrixDetails(totalMatrixDetails)
                .totalExams(totalExams)
                .totalPassages(totalPassages)
                .totalLessons(totalLessons)
                .totalTeachers(totalTeachers)
                .totalStudents(totalStudents)
                .totalWalletTransactions(totalWalletTransactions)
                .totalExamAttempts(totalExamAttempts)
                .totalStudentAnswers(totalStudentAnswers)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getLessonPlansChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<LessonPlan> lessonPlans = lessonPlanRepository.findAll().stream()
                .filter(lp -> !lp.isDeleted())
                .filter(lp -> lp.getCreatedAt() != null)
                .filter(lp -> !lp.getCreatedAt().isBefore(startDateTime) && !lp.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(lessonPlans, filterType, lp -> lp.getCreatedAt().toLocalDate());

        long total = lessonPlans.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getQuestionsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        // Lấy tất cả questions trong khoảng thời gian
        List<QuestionEntity> questions = questionRepository.findAll().stream()
                .filter(q -> !q.isDeleted())
                .filter(q -> q.getCreatedAt() != null)
                .filter(q -> !q.getCreatedAt().isBefore(startDateTime) && !q.getCreatedAt().isAfter(endDateTime))
                .toList();

        // Group theo filter type
        List<ChartDataPoint> dataPoints = groupByFilterType(questions, filterType, q -> q.getCreatedAt().toLocalDate());

        long total = questions.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getUsersChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        // Lấy tất cả accounts trong khoảng thời gian
        List<Account> accounts = accountRepository.findAll().stream()
                .filter(a -> !a.isDeleted())
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(startDateTime) && !a.getCreatedAt().isAfter(endDateTime))
                .toList();

        // Group theo filter type
        List<ChartDataPoint> dataPoints = groupByFilterType(accounts, filterType, a -> a.getCreatedAt().toLocalDate());

        long total = accounts.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getExamsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Exam> exams = examRepository.findAll().stream()
                .filter(e -> !e.isDeleted())
                .filter(e -> e.getCreatedAt() != null)
                .filter(e -> !e.getCreatedAt().isBefore(startDateTime) && !e.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(exams, filterType, e -> e.getCreatedAt().toLocalDate());
        long total = exams.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getClassroomsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Classroom> classrooms = classroomRepository.findAll().stream()
                .filter(c -> !c.isDeleted())
                .filter(c -> c.getCreatedAt() != null)
                .filter(c -> !c.getCreatedAt().isBefore(startDateTime) && !c.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(classrooms, filterType, c -> c.getCreatedAt().toLocalDate());
        long total = classrooms.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getTopicsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Topic> topics = topicRepository.findAll().stream()
                .filter(t -> !t.isDeleted())
                .filter(t -> t.getCreatedAt() != null)
                .filter(t -> !t.getCreatedAt().isBefore(startDateTime) && !t.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(topics, filterType, t -> t.getCreatedAt().toLocalDate());
        long total = topics.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getGradesChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Grade> grades = gradeRepository.findAll().stream()
                .filter(g -> !g.isDeleted())
                .filter(g -> g.getCreatedAt() != null)
                .filter(g -> !g.getCreatedAt().isBefore(startDateTime) && !g.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(grades, filterType, g -> g.getCreatedAt().toLocalDate());
        long total = grades.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getCurriculumsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Curriculum> curriculums = curriculumRepository.findAll().stream()
                .filter(c -> !c.isDeleted())
                .filter(c -> c.getCreatedAt() != null)
                .filter(c -> !c.getCreatedAt().isBefore(startDateTime) && !c.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(curriculums, filterType, c -> c.getCreatedAt().toLocalDate());
        long total = curriculums.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getMatricesChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Matrix> matrices = matrixRepository.findAll().stream()
                .filter(m -> !m.isDeleted())
                .filter(m -> m.getCreatedAt() != null)
                .filter(m -> !m.getCreatedAt().isBefore(startDateTime) && !m.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(matrices, filterType, m -> m.getCreatedAt().toLocalDate());
        long total = matrices.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public TimeSeriesChartResponse getAccountsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate) {
        LocalDate[] dateRange = getDateRange(startDate, endDate);
        startDate = dateRange[0];
        endDate = dateRange[1];

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        List<Account> accounts = accountRepository.findAll().stream()
                .filter(a -> !a.isDeleted())
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(startDateTime) && !a.getCreatedAt().isAfter(endDateTime))
                .toList();

        List<ChartDataPoint> dataPoints = groupByFilterType(accounts, filterType, a -> a.getCreatedAt().toLocalDate());
        long total = accounts.size();

        return TimeSeriesChartResponse.builder()
                .filterType(filterType.name())
                .data(dataPoints)
                .total(total)
                .build();
    }

    /**
     * Helper method để lấy date range, nếu null thì lấy theo tháng hiện tại
     * @return LocalDate[2] với [0] = startDate, [1] = endDate
     */
    private LocalDate[] getDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            LocalDate now = LocalDate.now();
            startDate = now.withDayOfMonth(1); // Ngày đầu tháng
            endDate = now.withDayOfMonth(now.lengthOfMonth()); // Ngày cuối tháng
        }
        return new LocalDate[]{startDate, endDate};
    }

    /**
     * Helper method để group data theo filter type
     */
    private <T> List<ChartDataPoint> groupByFilterType(
            List<T> items,
            ChartFilterType filterType,
            java.util.function.Function<T, LocalDate> dateExtractor
    ) {
        Map<String, Long> groupedData;

        switch (filterType) {
            case DATE:
                groupedData = items.stream()
                        .collect(Collectors.groupingBy(
                                item -> dateExtractor.apply(item).format(DateTimeFormatter.ofPattern("dd/MM/yyyy")),
                                Collectors.counting()
                        ));
                break;
            case WEEK:
                groupedData = items.stream()
                        .collect(Collectors.groupingBy(
                                item -> {
                                    LocalDate date = dateExtractor.apply(item);
                                    // Tuần của năm (ví dụ: Tuần 1, Tuần 2, ...)
                                    int weekOfYear = date.get(java.time.temporal.WeekFields.of(java.util.Locale.getDefault()).weekOfWeekBasedYear());
                                    return "Tuần " + weekOfYear;
                                },
                                Collectors.counting()
                        ));
                break;
            case MONTH:
                groupedData = items.stream()
                        .collect(Collectors.groupingBy(
                                item -> dateExtractor.apply(item).format(DateTimeFormatter.ofPattern("MM/yyyy")),
                                Collectors.counting()
                        ));
                break;
            case YEAR:
                groupedData = items.stream()
                        .collect(Collectors.groupingBy(
                                item -> String.valueOf(dateExtractor.apply(item).getYear()),
                                Collectors.counting()
                        ));
                break;
            default:
                groupedData = items.stream()
                        .collect(Collectors.groupingBy(
                                item -> dateExtractor.apply(item).format(DateTimeFormatter.ofPattern("MM/yyyy")),
                                Collectors.counting()
                        ));
        }

        // Convert to ChartDataPoint list và sort
        List<ChartDataPoint> dataPoints = new ArrayList<>();
        groupedData.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .forEach(entry -> dataPoints.add(ChartDataPoint.builder()
                        .label(entry.getKey())
                        .value(entry.getValue())
                        .build()));

        return dataPoints;
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentSubmissionResponse> getStudentSubmissions(String filter, Long classroomId) {
        // Lấy student ID từ token (authentication)
        Account currentUser = getCurrentAccount();
        validateStudent(currentUser);
        
        log.info("Getting student submissions for student ID: {}, classroomId: {}", currentUser.getId(), classroomId);

        // Lấy tất cả classrooms mà student đã join (với fetch join để tránh lazy loading)
        List<ClassEnrollment> enrollments = classEnrollmentRepository.findByStudent_IdAndIsDeletedFalse(currentUser.getId());
        List<Long> classroomIds = enrollments.stream()
                .map(enrollment -> enrollment.getClassroom().getId())
                .toList();
        
        log.info("Student {} has joined {} classrooms: {}", currentUser.getId(), classroomIds.size(), classroomIds);

        if (classroomIds.isEmpty()) {
            log.warn("Student {} has not joined any classrooms", currentUser.getId());
            return new ArrayList<>();
        }

        // Nếu có classroomId, chỉ lấy exams của classroom đó (và phải verify student đã join classroom này)
        if (classroomId != null) {
            if (!classroomIds.contains(classroomId)) {
                // Student chưa join classroom này, return empty
                log.warn("Student {} has not joined classroom {}", currentUser.getId(), classroomId);
                return new ArrayList<>();
            }
            classroomIds = List.of(classroomId);
            log.info("Filtering exams for classroomId: {}", classroomId);
        }

        // Fetch exams với matrix và classroom để tránh LazyInitializationException
        // Lấy exams từ cả exam.classroom (deprecated) và exam.classrooms (ManyToMany)
        // Bước 1: Dùng native query để lấy exam IDs từ bảng exam_classroom
        log.info("Fetching exam IDs from exam_classroom table for classroomIds: {}", classroomIds);
        List<Long> examIds = examRepository.findExamIdsByClassroomsIncludingManyToMany(classroomIds);
        log.info("Found {} exam IDs from exam_classroom: {}", examIds.size(), examIds);
        
        // Debug: Check if there are any exams in database at all
        long totalExams = examRepository.count();
        log.info("Total exams in database: {}", totalExams);
        
        // Debug: Check exams with isDeleted=false and isActive=true
        List<Exam> allActiveExams = examRepository.findAll().stream()
                .filter(e -> !e.isDeleted() && e.isActive())
                .toList();
        log.info("Total active exams in database: {}", allActiveExams.size());
        
        // Debug: Check if any exams are mapped to classroom 1 via exam_classroom table
        if (!classroomIds.isEmpty()) {
            for (Long cId : classroomIds) {
                log.info("Checking for exams mapped to classroom {} via exam_classroom table", cId);
            }
        }
        
        // Bước 2: Load full exam entities với EntityGraph để load relationships
        List<Exam> allExams;
        if (examIds.isEmpty()) {
            log.warn("No exam IDs found for classroomIds: {}", classroomIds);
            allExams = new ArrayList<>();
        } else {
            allExams = examRepository.findByIdInAndIsDeletedFalse(examIds);
            log.info("Loaded {} exam entities with relationships", allExams.size());
            
            // Log exam details
            for (Exam exam : allExams) {
                log.info("Exam ID: {}, Name: {}, Classroom ID: {}, Classrooms size: {}", 
                    exam.getId(), exam.getName(), 
                    exam.getClassroom() != null ? exam.getClassroom().getId() : null,
                    exam.getClassrooms() != null ? exam.getClassrooms().size() : 0);
                if (exam.getClassrooms() != null && !exam.getClassrooms().isEmpty()) {
                    log.info("Exam {} is mapped to classrooms: {}", exam.getId(),
                        exam.getClassrooms().stream()
                            .map(c -> c.getId().toString())
                            .collect(java.util.stream.Collectors.joining(", ")));
                }
            }
        }

        // Lấy tất cả attempts của student
        List<Attempts> studentAttempts = attemptsRepository.findByUserId(currentUser.getId()).stream()
                .filter(attempt -> !attempt.isDeleted())
                .toList();


        Map<Long, Attempts> attemptsMap = studentAttempts.stream()
                .collect(Collectors.toMap(
                        attempt -> attempt.getExam().getId(),
                        attempt -> attempt,
                        (existing, replacement) -> {
                            // Nếu có nhiều attempts, lấy cái mới nhất
                            return existing.getCreatedAt().isAfter(replacement.getCreatedAt()) ? existing : replacement;
                        }
                ));

        LocalDateTime now = LocalDateTime.now();
        List<StudentSubmissionResponse> submissions = new ArrayList<>();

        for (Exam exam : allExams) {
            try {
                Attempts attempt = attemptsMap.get(exam.getId());
                String status = determineStatus(exam, attempt, now);

                if (!shouldInclude(exam, filter, now)) {
                    continue;
                }

                // Map assessmentType sang SubmissionType
                AssessmentType assessmentType = null;
                if (exam.getMatrix() != null) {
                    assessmentType = exam.getMatrix().getAssessmentType();
                }
                SubmissionType type = SubmissionType.fromAssessmentType(assessmentType);

                StudentSubmissionResponse response = StudentSubmissionResponse.builder()
                        .id(exam.getId())
                        .title(exam.getName())
                        .type(type)
                        .classroomId(exam.getClassroom() != null ? exam.getClassroom().getId() : null)
                        .classroomName(exam.getClassroom() != null ? exam.getClassroom().getName() : null)
                        .deadline(exam.getEndTime())
                        .startTime(exam.getStartTime())
                        .status(status)
                        .submittedAt(attempt != null && attempt.getCompletedAt() != null ? attempt.getCompletedAt() : null)
                        .attemptId(attempt != null ? attempt.getId() : null)
                        .score(attempt != null ? attempt.getScore() : null)
                        .durationMinutes(exam.getDurationMinutes())
                        .totalPoints(exam.getTotalPoints())
                        .description(exam.getDescription())
                        .build();

                submissions.add(response);
            } catch (Exception e) {
                log.error("Error processing exam {}: {}", exam.getId(), e.getMessage(), e);
                // Skip this exam and continue
            }
        }

        // Sort theo deadline
        submissions.sort(Comparator.comparing(StudentSubmissionResponse::getDeadline,
                Comparator.nullsLast(Comparator.naturalOrder())));

        log.info("Returning {} submissions for student {} with filter: {}", 
            submissions.size(), currentUser.getId(), filter);
        
        return submissions;
    }

    private Account getCurrentAccount() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            log.error("Authentication is null");
            throw new ForbiddenException("Không có thông tin xác thực");
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof CustomUserDetails customUserDetails)) {
            log.error("Principal is not CustomUserDetails: {}", principal != null ? principal.getClass().getName() : "null");
            throw new ForbiddenException("Không có thông tin xác thực");
        }

        Account account = customUserDetails.getAccount();
        if (account == null) {
            log.error("Account is null in CustomUserDetails");
            throw new ResourceNotFoundException("Không tìm thấy tài khoản");
        }

        // Debug: Log authorities
        log.debug("User {} has authorities: {}", account.getUsername(), 
                authentication.getAuthorities().stream()
                        .map(a -> a.getAuthority())
                        .toList());

        Account foundAccount = accountRepository.findById(account.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản"));
        
        // Debug: Log role
        if (foundAccount.getRole() != null) {
            log.debug("Account {} has role: {}", foundAccount.getId(), foundAccount.getRole().getRoleName());
        } else {
            log.warn("Account {} has no role", foundAccount.getId());
        }
        
        return foundAccount;
    }

    private void validateStudent(Account account) {
        if (account.getRole() == null) {
            throw new ForbiddenException("Tài khoản không có quyền");
        }

        String roleName = account.getRole().getRoleName();
        if (!RoleEnum.STUDENT.name().equalsIgnoreCase(roleName)) {
            throw new ForbiddenException("Chỉ học sinh mới có thể truy cập API này");
        }
    }

    private String determineStatus(Exam exam, Attempts attempt, LocalDateTime now) {
        if (attempt == null) {
            // Chưa có attempt
            if (exam.getEndTime() != null && exam.getEndTime().isBefore(now)) {
                return "overdue";
            }
            return "pending";
        }

        // attempt.getStatus() đã là AttemptStatus enum rồi, không cần valueOf
        AttemptStatus attemptStatus = attempt.getStatus();
        if (attemptStatus == null) {
            return "pending";
        }

        return switch (attemptStatus) {
            case COMPLETED -> "submitted";
            case IN_PROGRESS -> "in_progress";
            case PENDING -> {
                if (exam.getEndTime() != null && exam.getEndTime().isBefore(now)) {
                    yield "overdue";
                }
                yield "pending";
            }
            default -> "pending";
        };
    }

    private boolean shouldInclude(Exam exam, String filter, LocalDateTime now) {
        if (filter == null || filter.isEmpty() || "all".equalsIgnoreCase(filter)) {
            return true;
        }

        LocalDateTime deadline = exam.getEndTime();
        if (deadline == null) {
            return true; // Nếu không có deadline, include
        }

        LocalDate deadlineDate = deadline.toLocalDate();
        LocalDate nowDate = now.toLocalDate();

        return switch (filter.toLowerCase()) {
            case "today" -> deadlineDate.equals(nowDate);
            case "week" -> {
                LocalDate weekFromNow = nowDate.plusDays(7);
                yield deadlineDate.isBefore(weekFromNow) || deadlineDate.equals(weekFromNow);
            }
            case "month" -> {
                LocalDate monthFromNow = nowDate.plusMonths(1);
                yield deadlineDate.isBefore(monthFromNow) || deadlineDate.equals(monthFromNow);
            }
            default -> true;
        };
    }

    @Override
    @Transactional(readOnly = true)
    public RevenueReportResponse getRevenueReport(LocalDate startDate, LocalDate endDate) {
        // Default to current month if dates not provided
        if (startDate == null || endDate == null) {
            LocalDate now = LocalDate.now();
            startDate = now.withDayOfMonth(1);
            endDate = now.withDayOfMonth(now.lengthOfMonth());
        }

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        // Get all wallet transactions in date range
        List<WalletTransaction> transactions = walletTransactionRepository.findAll().stream()
                .filter(t -> !t.isDeleted())
                .filter(t -> t.getCreatedAt() != null)
                .filter(t -> !t.getCreatedAt().isBefore(startDateTime) && !t.getCreatedAt().isAfter(endDateTime))
                .toList();

        // Calculate totals
        BigDecimal totalRevenue = transactions.stream()
                .filter(t -> "EARN_POINTS".equals(t.getTransactionType()))
                .map(WalletTransaction::getPointsChange)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalPointsEarned = transactions.stream()
                .filter(t -> "EARN_POINTS".equals(t.getTransactionType()))
                .map(WalletTransaction::getPointsChange)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalPointsExchanged = transactions.stream()
                .filter(t -> "EXCHANGE_POINTS".equals(t.getTransactionType()))
                .map(WalletTransaction::getPointsChange)
                .map(BigDecimal::abs) // Make positive for display
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Integer totalTokensUsed = transactions.stream()
                .filter(t -> "USE_TOKEN".equals(t.getTransactionType()))
                .mapToInt(t -> t.getTokensChange() != null ? Math.abs(t.getTokensChange()) : 0)
                .sum();

        // Build revenue items
        List<RevenueReportResponse.RevenueItem> items = transactions.stream()
                .map(t -> {
                    String userName = t.getUser() != null && t.getUser().getUsername() != null 
                            ? t.getUser().getUsername() 
                            : "N/A";
                    String userEmail = t.getUser() != null && t.getUser().getEmail() != null 
                            ? t.getUser().getEmail() 
                            : "N/A";
                    
                    return RevenueReportResponse.RevenueItem.builder()
                            .transactionId(t.getId())
                            .userName(userName)
                            .userEmail(userEmail)
                            .transactionType(t.getTransactionType())
                            .pointsChange(t.getPointsChange())
                            .tokensChange(t.getTokensChange())
                            .description(t.getDescription())
                            .transactionDate(t.getCreatedAt() != null ? t.getCreatedAt().toLocalDate() : null)
                            .build();
                })
                .sorted((a, b) -> {
                    if (a.getTransactionDate() == null && b.getTransactionDate() == null) return 0;
                    if (a.getTransactionDate() == null) return 1;
                    if (b.getTransactionDate() == null) return -1;
                    return b.getTransactionDate().compareTo(a.getTransactionDate()); // Descending
                })
                .toList();

        // Group by transaction type
        Map<String, List<WalletTransaction>> byType = transactions.stream()
                .collect(Collectors.groupingBy(WalletTransaction::getTransactionType));

        List<RevenueReportResponse.RevenueByType> revenueByType = byType.entrySet().stream()
                .map(entry -> {
                    List<WalletTransaction> typeTransactions = entry.getValue();
                    BigDecimal totalPoints = typeTransactions.stream()
                            .map(WalletTransaction::getPointsChange)
                            .map(p -> "EXCHANGE_POINTS".equals(entry.getKey()) ? p.abs() : p)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    Integer totalTokens = typeTransactions.stream()
                            .mapToInt(t -> t.getTokensChange() != null ? Math.abs(t.getTokensChange()) : 0)
                            .sum();
                    
                    return RevenueReportResponse.RevenueByType.builder()
                            .transactionType(entry.getKey())
                            .count((long) typeTransactions.size())
                            .totalPoints(totalPoints)
                            .totalTokens(totalTokens)
                            .build();
                })
                .toList();

        // Group by date
        Map<LocalDate, List<WalletTransaction>> byDate = transactions.stream()
                .filter(t -> t.getCreatedAt() != null)
                .collect(Collectors.groupingBy(t -> t.getCreatedAt().toLocalDate()));

        // Fill in all days in the range, even if there are no transactions
        List<RevenueReportResponse.RevenueByDate> revenueByDate = new ArrayList<>();
        LocalDate currentDate = startDate;
        
        while (!currentDate.isAfter(endDate)) {
            List<WalletTransaction> dateTransactions = byDate.getOrDefault(currentDate, Collections.emptyList());
            BigDecimal totalPoints = dateTransactions.stream()
                    .map(WalletTransaction::getPointsChange)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            Integer totalTokens = dateTransactions.stream()
                    .mapToInt(t -> t.getTokensChange() != null ? Math.abs(t.getTokensChange()) : 0)
                    .sum();
            
            revenueByDate.add(RevenueReportResponse.RevenueByDate.builder()
                    .date(currentDate)
                    .count((long) dateTransactions.size())
                    .totalPoints(totalPoints)
                    .totalTokens(totalTokens)
                    .build());
            
            currentDate = currentDate.plusDays(1);
        }

        return RevenueReportResponse.builder()
                .startDate(startDate)
                .endDate(endDate)
                .totalRevenue(totalRevenue)
                .totalPointsEarned(totalPointsEarned)
                .totalPointsExchanged(totalPointsExchanged)
                .totalTokensUsed(totalTokensUsed)
                .totalTransactions((long) transactions.size())
                .items(items)
                .revenueByType(revenueByType)
                .revenueByDate(revenueByDate)
                .build();
    }

}
