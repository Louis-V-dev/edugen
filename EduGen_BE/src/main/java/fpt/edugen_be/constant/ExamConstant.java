package fpt.edugen_be.constant;

public class ExamConstant {

    private ExamConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/exams";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

