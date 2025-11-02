package fpt.edugen_be.constant;

public class AttemptsConstant {

    private AttemptsConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/attempts";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

