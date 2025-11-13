package fpt.edugen_be.service;

import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;

public interface DashboardService {
    void triggerDashboardUpdate();
    DashboardSummaryResponse getDashboardSummary();
}
