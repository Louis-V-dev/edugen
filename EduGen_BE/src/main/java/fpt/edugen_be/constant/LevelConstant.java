package fpt.edugen_be.constant;

public class LevelConstant {

    private LevelConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/levels";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;

    public static final String SWAGGER_TAG_NAME = "Quản lý mức độ";
    public static final String SWAGGER_TAG_DESCRIPTION = "API để quản lý mức độ";
}

