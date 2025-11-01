package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "question_category")
@Data
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@EqualsAndHashCode(callSuper = false)
@Builder
public class QuestionCategoryEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "category_id")
    UUID categoryId;

    @Column(name = "category_code")
    String categoryCode;

    @Column(name = "category_name")
    String categoryName;

    @Column(name = "description")
    String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_category_id")
    QuestionCategoryEntity parentCategory; // Để tạo cây phân cấp

    @OneToMany(mappedBy = "parentCategory", cascade = CascadeType.ALL)
    @Builder.Default
    List<QuestionCategoryEntity> subCategories = new ArrayList<>();

    @OneToMany(mappedBy = "category")
    @Builder.Default
    List<QuestionEntity> questions = new ArrayList<>();
}

