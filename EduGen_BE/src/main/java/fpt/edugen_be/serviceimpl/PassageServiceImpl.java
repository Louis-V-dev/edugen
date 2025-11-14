package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.passage.PassageRequest;
import fpt.edugen_be.dto.response.PassageResponse;
import fpt.edugen_be.entity.Passage;
import fpt.edugen_be.entity.Skill;
import fpt.edugen_be.exception.EntityValidationException;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.PassageRepository;
import fpt.edugen_be.repository.SkillRepository;
import fpt.edugen_be.service.PassageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PassageServiceImpl implements PassageService {

    private final PassageRepository passageRepository;
    private final SkillRepository skillRepository;

    @Override
    @Transactional(readOnly = true)
    public List<PassageResponse> getAll(Long skillId) {
        List<Passage> passages = skillId != null
                ? passageRepository.findByIsDeletedFalseAndSkill_Id(skillId)
                : passageRepository.findByIsDeletedFalse();
        return passages.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PassageResponse getById(Long id) {
        Passage passage = getPassageEntity(id);
        return toResponse(passage);
    }

    @Override
    @Transactional
    public PassageResponse create(PassageRequest request) {
        Skill skill = skillRepository.findByIdAndIsDeletedFalse(request.getSkillId())
                .orElseThrow(() -> new EntityValidationException("Không tìm thấy kỹ năng với ID: " + request.getSkillId()));

        Passage passage = Passage.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .skill(skill)
                .build();
        passage.setDeleted(false);
        passage.setActive(true);

        Passage saved = passageRepository.save(passage);
        log.info("Created new passage with id {}", saved.getId());
        return toResponse(saved);
    }

    @Override
    @Transactional
    public PassageResponse update(Long id, PassageRequest request) {
        Passage passage = getPassageEntity(id);

        if (request.getTitle() != null) {
            passage.setTitle(request.getTitle());
        }

        if (request.getContent() != null) {
            passage.setContent(request.getContent());
        }

        if (request.getSkillId() != null) {
            Skill skill = skillRepository.findByIdAndIsDeletedFalse(request.getSkillId())
                    .orElseThrow(() -> new EntityValidationException("Không tìm thấy kỹ năng với ID: " + request.getSkillId()));
            passage.setSkill(skill);
        }

        Passage saved = passageRepository.save(passage);
        log.info("Updated passage {}", id);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Passage passage = getPassageEntity(id);
        passage.setDeleted(true);
        passageRepository.save(passage);
        log.info("Soft deleted passage {}", id);
    }

    @Override
    @Transactional
    public PassageResponse restore(Long id) {
        Passage passage = passageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đoạn văn với ID: " + id));
        passage.setDeleted(false);
        Passage saved = passageRepository.save(passage);
        log.info("Restored passage {}", id);
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Passage getPassageEntity(Long id) {
        if (id == null) {
            return null;
        }
        return passageRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new EntityValidationException("Không tìm thấy đoạn văn với ID: " + id));
    }

    private PassageResponse toResponse(Passage passage) {
        return PassageResponse.builder()
                .id(passage.getId())
                .title(passage.getTitle())
                .content(passage.getContent())
                .skillId(passage.getSkill() != null ? passage.getSkill().getId() : null)
                .skillName(passage.getSkill() != null
                        ? (passage.getSkill().getDisplayName() != null
                        ? passage.getSkill().getDisplayName()
                        : passage.getSkill().getName())
                        : null)
                .build();
    }
}

