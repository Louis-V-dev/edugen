package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.DashboardConstant;
import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;
import fpt.edugen_be.event.DashboardDataChangedEvent;
import fpt.edugen_be.service.AccountService;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.service.LessonPlanService;
import fpt.edugen_be.service.QuestionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final LessonPlanService lessonPlanService;
    private final QuestionService questionService;
    private final AccountService accountService;
    private final ApplicationEventPublisher eventPublisher;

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
}
