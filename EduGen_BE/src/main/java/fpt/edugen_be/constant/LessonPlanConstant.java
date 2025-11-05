package fpt.edugen_be.constant;

public class LessonPlanConstant {

    private LessonPlanConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/lesson-plan";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

