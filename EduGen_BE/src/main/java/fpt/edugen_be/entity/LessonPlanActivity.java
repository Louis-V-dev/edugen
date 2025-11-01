package fpt.edugen_be.entity;

import fpt.edugen_be.enums.LessonActivityType;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LessonPlanActivity {

    @Column(name = "activity_uid", length = 64)
    private String uid;

    @Column(name = "activity_title", nullable = false, length = 255)
    private String title;

    @Column(name = "activity_description", length = 2000)
    private String description;

    @Column(name = "activity_duration")
    private Integer duration;

    @Enumerated(EnumType.STRING)
    @Column(name = "activity_type", length = 30)
    private LessonActivityType type;

    @Column(name = "activity_order", insertable = false, updatable = false)
    private Integer orderIndex;
}
