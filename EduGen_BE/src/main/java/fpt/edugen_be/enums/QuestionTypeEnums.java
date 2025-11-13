package fpt.edugen_be.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.util.Arrays;

@Getter
@RequiredArgsConstructor
public enum QuestionTypeEnums {
    MULTIPLE_CHOICE(1L, "Trắc nghiệm"), // Trắc nghiệm
    ESSAY(2L, "Tự luận");               // Tự luận

    private final long id;
    private final String displayName;

    public static QuestionTypeEnums fromId(Long id) {
        if (id == null) {
            return null;
        }
        return Arrays.stream(values())
                .filter(type -> type.id == id)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Không hỗ trợ questionType với ID: " + id));
    }
}
