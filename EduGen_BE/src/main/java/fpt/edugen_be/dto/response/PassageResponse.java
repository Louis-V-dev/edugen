package fpt.edugen_be.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.io.Serializable;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PassageResponse implements Serializable {

    Long id;

    String title;

    String content;

    Long gradeId;

    String gradeName;

    Long lessonId;

    String lessonName;
}

