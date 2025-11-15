package fpt.edugen_be.enums;

public enum ExamType {
    PRACTICE("Ôn tập"),      // Bài ôn tập
    EXAM("Bài kiểm tra");    // Bài kiểm tra chính thức

    private final String displayName;

    ExamType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}

