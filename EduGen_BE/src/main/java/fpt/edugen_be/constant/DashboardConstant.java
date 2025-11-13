package fpt.edugen_be.constant;

public class DashboardConstant {

    private DashboardConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/dashboard";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Dashboard";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để lấy thông tin dashboard";

    // Success messages
    public static final String MESSAGE_SUCCESS_GET_DASHBOARD_SUMMARY = "Lấy thông tin dashboard thành công";

    // Log messages
    public static final String LOG_INFO_TRIGGERING_DASHBOARD_UPDATE = "Triggering dashboard update...";
    public static final String LOG_INFO_DASHBOARD_UPDATE_EVENT_PUBLISHED = "Dashboard update event published";
}

