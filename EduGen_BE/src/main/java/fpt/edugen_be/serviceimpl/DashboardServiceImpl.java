package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.DashboardConstant;
import fpt.edugen_be.dto.response.dashboard.ChartDataPoint;
import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;
import fpt.edugen_be.dto.response.dashboard.TimeSeriesChartResponse;
import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.LessonPlan;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.enums.ChartFilterType;
import fpt.edugen_be.event.DashboardDataChangedEvent;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.LessonPlanRepository;
import fpt.edugen_be.repository.QuestionRepository;
import fpt.edugen_be.service.AccountService;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.service.LessonPlanService;
import fpt.edugen_be.service.QuestionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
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
    private final LessonPlanRepository lessonPlanRepository;
    private final QuestionRepository questionRepository;
    private final AccountRepository accountRepository;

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
        long totalLessonPlans = lessonPlanService.getTotalLessonPlans();
        long totalQuestions = questionService.getTotalQuestions();
        int activeUsers = accountService.getActiveUsers();
        double completionRate = lessonPlanService.getCompletionRate(totalLessonPlans);

        return DashboardSummaryResponse.builder()
                .totalLessonPlans(totalLessonPlans)
                .totalQuestions(totalQuestions)
                .activeUsers(activeUsers)
                .completionRate(completionRate)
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
                .collect(Collectors.toList());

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
}
