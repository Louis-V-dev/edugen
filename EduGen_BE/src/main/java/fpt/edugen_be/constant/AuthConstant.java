package fpt.edugen_be.constant;

public class AuthConstant {

    private AuthConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/auth";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Xác thực người dùng";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để xác thực người dùng";
}

