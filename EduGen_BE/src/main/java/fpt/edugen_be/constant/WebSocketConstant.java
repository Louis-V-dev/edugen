package fpt.edugen_be.constant;

public class WebSocketConstant {

    private WebSocketConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String MESSAGE_BROKER_PREFIX = "/topic";
    public static final String APPLICATION_DESTINATION_PREFIX = "/app";
    public static final String STOMP_ENDPOINT = "/ws";
    public static final String[] ALLOWED_ORIGINS = {
            "http://localhost:3000",
            "http://localhost:5000"
    };

    // Security paths
    public static final String WEBSOCKET_ENDPOINT_PATH = STOMP_ENDPOINT;
    public static final String SOCKJS_ENDPOINT_PATH = STOMP_ENDPOINT + "/**";

    // Dashboard topics
    public static final String DASHBOARD_DESTINATION = MESSAGE_BROKER_PREFIX + "/dashboard";
    public static final String DASHBOARD_SUMMARY_TOPIC = MESSAGE_BROKER_PREFIX + "/dashboard/summary";
    public static final String DASHBOARD_REVENUE_BOOKING_TOPIC = MESSAGE_BROKER_PREFIX + "/dashboard/revenue-booking";
    public static final String DASHBOARD_REVENUE_BY_MOVIE_TOPIC = MESSAGE_BROKER_PREFIX + "/dashboard/revenue-by-movie";
    public static final String DASHBOARD_PERFORMANCE_TIME_TOPIC = MESSAGE_BROKER_PREFIX + "/dashboard/performance-time";
    public static final String DASHBOARD_ROOM_OCCUPANCY_TOPIC = MESSAGE_BROKER_PREFIX + "/dashboard/room-occupancy";
}

