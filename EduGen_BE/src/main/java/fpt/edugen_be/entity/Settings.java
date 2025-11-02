package fpt.edugen_be.entity;

import fpt.edugen_be.base.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "settings")
@Getter
@Setter
@SuperBuilder
@AllArgsConstructor
@NoArgsConstructor
public class Settings extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "settings_id")
    private Long id;

    @Column(name = "section_key", nullable = false, unique = true, length = 100)
    private String sectionKey; // hero, features, stats, testimonials, cta, etc.

    @Column(name = "section_name", nullable = false, length = 200)
    private String sectionName;

    @Column(name = "content_json", columnDefinition = "TEXT")
    private String contentJson; // JSON content của section
}

