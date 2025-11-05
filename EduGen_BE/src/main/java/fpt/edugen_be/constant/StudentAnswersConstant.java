package fpt.edugen_be.constant;

public class StudentAnswersConstant {

    private StudentAnswersConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/student-answers";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

