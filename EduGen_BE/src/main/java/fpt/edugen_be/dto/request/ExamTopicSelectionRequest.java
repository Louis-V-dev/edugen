package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExamTopicSelectionRequest {

    @NotNull(message = "topicId không được để trống")
    private Long topicId;

    private List<Long> lessonIds;
}


