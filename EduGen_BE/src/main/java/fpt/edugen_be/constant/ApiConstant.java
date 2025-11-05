package fpt.edugen_be.constant;

public class ApiConstant {

    private ApiConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String API_BASE = "/api";

    public static final String API_AUTH = API_BASE + "/auth/**";
    public static final String SWAGGER_DOCS = "/v3/api-docs/**";
    public static final String SWAGGER_UI = "/swagger-ui/**";
    public static final String SWAGGER_UI_HTML = "/swagger-ui.html";
}

