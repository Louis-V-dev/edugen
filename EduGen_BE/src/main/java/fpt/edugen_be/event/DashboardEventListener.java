package fpt.edugen_be.event;

import fpt.edugen_be.constant.WebSocketConstant;
import fpt.edugen_be.service.DashboardService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionSubscribeEvent;

@Slf4j
@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class DashboardEventListener {
    SimpMessagingTemplate messagingTemplate;
    DashboardService dashboardService;


    @EventListener
    public void handleDashboardChanged(DashboardDataChangedEvent event) {
        // Gửi từng phần dữ liệu đến đúng topic
        messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_SUMMARY_TOPIC, event.summaryReport());
//        messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_REVENUE_BOOKING_TOPIC, event.revenueBookingReport());
//        messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_REVENUE_BY_MOVIE_TOPIC, event.movieRevenueReport());
//        messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_PERFORMANCE_TIME_TOPIC, event.performanceTimeReport());
//        messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_ROOM_OCCUPANCY_TOPIC, event.roomOccupancyReport());
    }

    @EventListener
    public void handleSubscribeEvent(SessionSubscribeEvent event) {
        StompHeaderAccessor sha = StompHeaderAccessor.wrap(event.getMessage());
        String destination = sha.getDestination();

        if (destination == null) {
            return;
        }

        switch (destination) {
            case WebSocketConstant.DASHBOARD_DESTINATION -> dashboardService.triggerDashboardUpdate();
            case WebSocketConstant.DASHBOARD_SUMMARY_TOPIC ->
                    messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_SUMMARY_TOPIC, dashboardService.getDashboardSummary());
//            case WebSocketConstant.DASHBOARD_REVENUE_BOOKING_TOPIC ->
//                    messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_REVENUE_BOOKING_TOPIC, dashboardService.getRevenueChart());
//            case WebSocketConstant.DASHBOARD_REVENUE_BY_MOVIE_TOPIC ->
//                    messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_REVENUE_BY_MOVIE_TOPIC, dashboardService.getMovieRevenueReport());
//            case WebSocketConstant.DASHBOARD_PERFORMANCE_TIME_TOPIC ->
//                    messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_PERFORMANCE_TIME_TOPIC, dashboardService.getPerformanceTimeChart());
//            case WebSocketConstant.DASHBOARD_ROOM_OCCUPANCY_TOPIC ->
//                    messagingTemplate.convertAndSend(WebSocketConstant.DASHBOARD_ROOM_OCCUPANCY_TOPIC, dashboardService.getRoomOccupancyReport());
            default -> log.error("Unknown destination: {}", destination);
        }
    }


}


