package fpt.edugen_be.service;

import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;
import fpt.edugen_be.dto.response.dashboard.TimeSeriesChartResponse;
import fpt.edugen_be.enums.ChartFilterType;

import java.time.LocalDate;

public interface DashboardService {
    void triggerDashboardUpdate();
    DashboardSummaryResponse getDashboardSummary();
    
    TimeSeriesChartResponse getLessonPlansChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);
    
    TimeSeriesChartResponse getQuestionsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);
    
    TimeSeriesChartResponse getUsersChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);
}
