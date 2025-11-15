package fpt.edugen_be.enums;

public enum ExamStatus {
    DRAFT("Nháp"),                    // Đề thi đang được soạn thảo
    PUBLISHED("Đã phát hành"),        // Đề thi đã được phát hành, học sinh có thể làm
    CLOSED("Đã đóng"),                // Đề thi đã đóng, không còn nhận bài làm
    ARCHIVED("Đã lưu trữ");           // Đề thi đã được lưu trữ

    private final String displayName;

    ExamStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}

