package fpt.edugen_be.util;

import fpt.edugen_be.entity.*;
import fpt.edugen_be.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Utility class for matching and creating entities following Option B:
 * Validate and match existing entities, create only if missing
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EntityMatcher {

    private final GradeRepository gradeRepository;
    private final LevelRepository levelRepository;
    private final TopicRepository topicRepository;
    private final SkillRepository skillRepository;
    private final CurriculumSemesterRepository curriculumSemesterRepository;

    private int entitiesCreatedCount = 0;

    /**
     * Find or create Grade by name
     */
    public Grade findOrCreateGrade(String gradeName) {
        if (gradeName == null || gradeName.isBlank()) {
            return null;
        }

        // Try to find by name
        Optional<Grade> existing = gradeRepository.findAll().stream()
                .filter(g -> !g.isDeleted() && gradeName.equalsIgnoreCase(g.getGradeName()))
                .findFirst();

        if (existing.isPresent()) {
            return existing.get();
        }

        // Extract grade level - if cannot extract, use default value 1
        Integer gradeLevel = extractGradeLevel(gradeName);
        if (gradeLevel == null) {
            log.warn("Cannot extract grade level from '{}', using default value 1", gradeName);
            gradeLevel = 1; // Default to level 1 if cannot extract
        }

        // Create new Grade
        Grade newGrade = Grade.builder()
                .gradeName(gradeName.trim())
                .gradeLevel(gradeLevel)
                .build();
        newGrade.setDeleted(false);
        newGrade.setActive(true);
        Grade saved = gradeRepository.save(newGrade);
        entitiesCreatedCount++;
        log.info("Created new Grade: {} with level {}", gradeName, gradeLevel);
        return saved;
    }

    /**
     * Find or create Level by name
     */
    public Level findOrCreateLevel(String levelName) {
        if (levelName == null || levelName.isBlank()) {
            return null;
        }

        Optional<Level> existing = levelRepository.findByName(levelName);
        if (existing.isPresent() && !existing.get().isDeleted()) {
            return existing.get();
        }

        // Create new Level
        Level newLevel = Level.builder()
                .name(levelName.trim())
                .displayOrder(0)
                .build();
        newLevel.setDeleted(false);
        newLevel.setActive(true);
        Level saved = levelRepository.save(newLevel);
        entitiesCreatedCount++;
        log.info("Created new Level: {}", levelName);
        return saved;
    }

    /**
     * Find or create Skill by name (case-insensitive)
     */
    public Skill findOrCreateSkill(String skillName) {
        if (skillName == null || skillName.isBlank()) {
            return null;
        }

        String normalizedName = skillName.trim().toUpperCase();
        
        // Try to find existing skill (case-insensitive)
        Skill existing = skillRepository.findAll().stream()
                .filter(s -> !s.isDeleted() && s.getName() != null && s.getName().equalsIgnoreCase(normalizedName))
                .findFirst()
                .orElse(null);
        
        if (existing != null) {
            return existing;
        }

        // Create new Skill
        Skill newSkill = Skill.builder()
                .name(normalizedName)
                .displayName(skillName.trim())
                .displayOrder(0)
                .build();
        newSkill.setDeleted(false);
        newSkill.setActive(true);
        Skill saved = skillRepository.save(newSkill);
        entitiesCreatedCount++;
        log.info("Created new Skill: {}", skillName);
        return saved;
    }

    /**
     * Find or create Topic by name and grade
     */
    public Topic findOrCreateTopic(String topicName, Grade grade, CurriculumSemester curriculumSemester) {
        if (topicName == null || topicName.isBlank() || grade == null) {
            return null;
        }

        // Try to find by name and grade
        Optional<Topic> existing = topicRepository.findAll().stream()
                .filter(t -> !t.isDeleted()
                        && topicName.equalsIgnoreCase(t.getTopicName())
                        && t.getGrade() != null
                        && t.getGrade().getGradeId().equals(grade.getGradeId()))
                .findFirst();

        if (existing.isPresent()) {
            return existing.get();
        }

        // Need curriculumSemester for Topic creation
        if (curriculumSemester == null) {
            // Try to find a default curriculum semester for this grade
            curriculumSemester = curriculumSemesterRepository.findAll().stream()
                    .filter(cs -> !cs.isDeleted()
                            && cs.getCurriculum() != null
                            && cs.getCurriculum().getGrade() != null
                            && cs.getCurriculum().getGrade().getGradeId().equals(grade.getGradeId()))
                    .findFirst()
                    .orElse(null);

            if (curriculumSemester == null) {
                log.warn("Cannot create Topic {} without CurriculumSemester for Grade {}", topicName, grade.getGradeName());
                return null;
            }
        }

        // Create new Topic
        Topic newTopic = Topic.builder()
                .grade(grade)
                .curriculumSemester(curriculumSemester)
                .topicName(topicName.trim())
                .topicOrder(0)
                .build();
        newTopic.setDeleted(false);
        newTopic.setActive(true);
        Topic saved = topicRepository.save(newTopic);
        entitiesCreatedCount++;
        log.info("Created new Topic: {} for Grade {}", topicName, grade.getGradeName());
        return saved;
    }

    /**
     * Find multiple Topics by names
     */
    public List<Topic> findOrCreateTopics(List<String> topicNames, Grade grade, CurriculumSemester curriculumSemester) {
        List<Topic> topics = new ArrayList<>();
        for (String topicName : topicNames) {
            Topic topic = findOrCreateTopic(topicName, grade, curriculumSemester);
            if (topic != null) {
                topics.add(topic);
            }
        }
        return topics;
    }

    /**
     * Extract grade level number from grade name (e.g., "Grade 10" -> 10)
     */
    private Integer extractGradeLevel(String gradeName) {
        if (gradeName == null) {
            return null;
        }
        try {
            // Try to extract number from string
            String numberStr = gradeName.replaceAll("[^0-9]", "");
            if (!numberStr.isEmpty()) {
                return Integer.parseInt(numberStr);
            }
        } catch (NumberFormatException e) {
            // Ignore
        }
        return null;
    }

    /**
     * Get count of entities created in current session
     */
    public int getEntitiesCreatedCount() {
        return entitiesCreatedCount;
    }

    /**
     * Reset the counter
     */
    public void resetCounter() {
        entitiesCreatedCount = 0;
    }
}

