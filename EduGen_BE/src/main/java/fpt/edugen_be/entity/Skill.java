package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "skill")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Skill extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "skill_id")
    private Long id;

    @Column(name = "name", nullable = false, unique = true, length = 100)
    private String name; // READING, WRITING, LISTENING, SPEAKING

    @Column(name = "display_name", nullable = false, length = 100)
    private String displayName; // Đọc, Viết, Nghe, Nói

    @Column(name = "display_order")
    private Integer displayOrder;

    @OneToMany(mappedBy = "skill", fetch = FetchType.LAZY)
    @Builder.Default
    private List<MatrixDetail> matrixDetails = new ArrayList<>();
}


