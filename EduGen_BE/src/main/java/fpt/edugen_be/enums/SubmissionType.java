package fpt.edugen_be.enums;

public enum SubmissionType {
    ASSIGNMENT("assignment", "Bài tập"),
    QUIZ("quiz", "Quiz"),
    EXAM("exam", "Kiểm tra");

    private final String code;
    private final String displayName;

    SubmissionType(String code, String displayName) {
        this.code = code;
        this.displayName = displayName;
    }

    public String getCode() {
        return code;
    }

    public String getDisplayName() {
        return displayName;
    }

    /**
     * Map AssessmentType sang SubmissionType
     */
    public static SubmissionType fromAssessmentType(AssessmentType assessmentType) {
        if (assessmentType == null) {
            return EXAM;
        }

        return switch (assessmentType) {
            case ORAL, FIFTEEN_MINUTE, PERIOD -> QUIZ;
            case FORMATIVE -> ASSIGNMENT;
            case MIDTERM, FINAL, SUMMATIVE -> EXAM;
        };
    }
}

