package fpt.edugen_be.controller;

import fpt.edugen_be.base.ApiResponse;
import fpt.edugen_be.constant.DashboardConstant;
import fpt.edugen_be.dto.response.StudentSubmissionResponse;
import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;
import fpt.edugen_be.dto.response.dashboard.RevenueReportResponse;
import fpt.edugen_be.dto.response.dashboard.TimeSeriesChartResponse;
import fpt.edugen_be.enums.ChartFilterType;
import fpt.edugen_be.service.DashboardService;
import fpt.edugen_be.util.ExcelGenerator;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@Tag(name = DashboardConstant.SWAGGER_TAG_NAME, description = DashboardConstant.SWAGGER_TAG_DESCRIPTION)
@RequestMapping(DashboardConstant.API_BASE_PATH)
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final ExcelGenerator excelGenerator;

    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy thông tin tổng quan dashboard")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> getDashboardSummary() {
        DashboardSummaryResponse summary = dashboardService.getDashboardSummary();
        return ResponseEntity.ok(ApiResponse.success(DashboardConstant.MESSAGE_SUCCESS_GET_DASHBOARD_SUMMARY, summary));
    }

    @GetMapping("/charts/lesson-plans")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho giáo án")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getLessonPlansChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getLessonPlansChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data giáo án thành công", chart));
    }

    @GetMapping("/charts/questions")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho câu hỏi")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getQuestionsChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getQuestionsChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data câu hỏi thành công", chart));
    }

    @GetMapping("/charts/users")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho người dùng")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getUsersChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getUsersChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data người dùng thành công", chart));
    }

    @GetMapping("/charts/exams")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho đề thi")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getExamsChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getExamsChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data đề thi thành công", chart));
    }

    @GetMapping("/charts/classrooms")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho lớp học")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getClassroomsChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getClassroomsChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data lớp học thành công", chart));
    }

    @GetMapping("/charts/topics")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho chủ đề")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getTopicsChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getTopicsChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data chủ đề thành công", chart));
    }

    @GetMapping("/charts/grades")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho khối lớp")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getGradesChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getGradesChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data khối lớp thành công", chart));
    }

    @GetMapping("/charts/curriculums")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho khung chương trình")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getCurriculumsChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getCurriculumsChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data khung chương trình thành công", chart));
    }

    @GetMapping("/charts/matrices")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho ma trận")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getMatricesChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getMatricesChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data ma trận thành công", chart));
    }

    @GetMapping("/charts/accounts")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    @Operation(summary = "Lấy chart data cho tài khoản")
    public ResponseEntity<ApiResponse<TimeSeriesChartResponse>> getAccountsChart(
            @Parameter(description = "Loại filter (DATE, WEEK, MONTH, YEAR)", example = "MONTH")
            @RequestParam(defaultValue = "MONTH") ChartFilterType filterType,
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        TimeSeriesChartResponse chart = dashboardService.getAccountsChart(filterType, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy chart data tài khoản thành công", chart));
    }

    @GetMapping("/student/submissions")
    // @PreAuthorize("hasAnyRole('STUDENT')") // Temporarily commented for testing
    @Operation(summary = "Lấy danh sách submissions/exams của học sinh")
    public ResponseEntity<ApiResponse<List<StudentSubmissionResponse>>> getStudentSubmissions(
            @Parameter(description = "Filter: today, week, month, all", example = "week")
            @RequestParam(required = false, defaultValue = "all") String filter,
            @Parameter(description = "Classroom ID để filter (optional)", example = "1")
            @RequestParam(required = false) Long classroomId
    ) {
        List<StudentSubmissionResponse> submissions = dashboardService.getStudentSubmissions(filter, classroomId);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách submissions thành công", submissions));
    }

    @GetMapping("/revenue/report")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Lấy báo cáo doanh thu")
    public ResponseEntity<ApiResponse<RevenueReportResponse>> getRevenueReport(
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        RevenueReportResponse report = dashboardService.getRevenueReport(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy báo cáo doanh thu thành công", report));
    }

    @GetMapping("/revenue/report/export")
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Xuất báo cáo doanh thu ra file Excel")
    public ResponseEntity<Resource> exportRevenueReport(
            @Parameter(description = "Ngày bắt đầu (yyyy-MM-dd)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "Ngày kết thúc (yyyy-MM-dd)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        RevenueReportResponse report = dashboardService.getRevenueReport(startDate, endDate);
        Resource resource = excelGenerator.generateRevenueReportExcel(report);
        
        String filename = String.format("revenue_report_%s_to_%s.xlsx", 
                report.getStartDate(), report.getEndDate());
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }
}


