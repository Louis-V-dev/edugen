package fpt.edugen_be.dto.response.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimeSeriesChartResponse implements Serializable {
    private String filterType;  // DATE, WEEK, MONTH, YEAR
    private List<ChartDataPoint> data;  // Danh sách data points
    private Long total;  // Tổng số lượng
}

