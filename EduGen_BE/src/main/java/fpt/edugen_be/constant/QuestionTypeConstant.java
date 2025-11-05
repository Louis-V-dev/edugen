package fpt.edugen_be.constant;

public class QuestionTypeConstant {

    private QuestionTypeConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/question-types";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

