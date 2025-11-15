package fpt.edugen_be.service;

import fpt.edugen_be.dto.response.StudentSubmissionResponse;
import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;
import fpt.edugen_be.dto.response.dashboard.TimeSeriesChartResponse;
import fpt.edugen_be.enums.ChartFilterType;

import java.time.LocalDate;
import java.util.List;

public interface DashboardService {
    void triggerDashboardUpdate();
    DashboardSummaryResponse getDashboardSummary();
    
    // Existing chart methods
    TimeSeriesChartResponse getLessonPlansChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);
    
    TimeSeriesChartResponse getQuestionsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);
    
    TimeSeriesChartResponse getUsersChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    // New chart methods for additional entities
    TimeSeriesChartResponse getExamsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    TimeSeriesChartResponse getClassroomsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    TimeSeriesChartResponse getTopicsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    TimeSeriesChartResponse getGradesChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    TimeSeriesChartResponse getCurriculumsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    TimeSeriesChartResponse getMatricesChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    TimeSeriesChartResponse getAccountsChart(ChartFilterType filterType, LocalDate startDate, LocalDate endDate);

    List<StudentSubmissionResponse> getStudentSubmissions(String filter, Long classroomId);

    fpt.edugen_be.dto.response.dashboard.RevenueReportResponse getRevenueReport(LocalDate startDate, LocalDate endDate);
}
