package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "level")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Level extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "level_id")
    private Long id;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "display_order")
    private Integer displayOrder;

    @OneToMany(mappedBy = "level", fetch = FetchType.LAZY)
    @Builder.Default
    private List<MatrixDetail> matrixDetails = new ArrayList<>();

    @OneToMany(mappedBy = "level", fetch = FetchType.LAZY)
    @Builder.Default
    private List<QuestionEntity> questions = new ArrayList<>();
}

