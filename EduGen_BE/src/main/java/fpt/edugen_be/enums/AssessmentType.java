package fpt.edugen_be.enums;

public enum AssessmentType {
    ORAL("Kiểm tra miệng"),
    FIFTEEN_MINUTE("Kiểm tra 15 phút"),
    PERIOD("Kiểm tra 1 tiết"),
    MIDTERM("Kiểm tra giữa kỳ"),
    FINAL("Kiểm tra cuối kỳ"),
    FORMATIVE("Đánh giá thường xuyên"),
    SUMMATIVE("Đánh giá định kỳ");

    private final String displayName;

    AssessmentType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static AssessmentType fromString(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }

        String normalized = raw.trim()
                .replace('-', '_')
                .replace(' ', '_')
                .toUpperCase();

        // Support common Vietnamese shorthand inputs
        if (normalized.equals("15P") || normalized.equals("KT15P") || normalized.equals("KT_15P")) {
            normalized = "FIFTEEN_MINUTE";
        } else if (normalized.equals("1_TIET") || normalized.equals("KT1TIET") || normalized.equals("KT_1_TIET")
                || normalized.equals("FORTY_FIVE_MINUTE")) {
            normalized = "PERIOD";
        } else if (normalized.equals("GIUA_KY") || normalized.equals("GIUAKI") || normalized.equals("KTGK")) {
            normalized = "MIDTERM";
        } else if (normalized.equals("CUOI_KY") || normalized.equals("CUOIKI") || normalized.equals("KTCK")) {
            normalized = "FINAL";
        }

        try {
            return AssessmentType.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Không hỗ trợ assessmentType: " + raw);
        }
    }
}
