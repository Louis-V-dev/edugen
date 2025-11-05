package fpt.edugen_be.constant;

public class ExamQuestionConstant {

    private ExamQuestionConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/exam-questions";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

