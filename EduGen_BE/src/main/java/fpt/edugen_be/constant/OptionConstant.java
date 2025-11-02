package fpt.edugen_be.constant;

public class OptionConstant {

    private OptionConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/options";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

