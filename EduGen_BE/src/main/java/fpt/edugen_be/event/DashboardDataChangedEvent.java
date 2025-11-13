package fpt.edugen_be.event;

import fpt.edugen_be.dto.response.dashboard.DashboardSummaryResponse;

public record DashboardDataChangedEvent(
        DashboardSummaryResponse summaryReport
) {}
