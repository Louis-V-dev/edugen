package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.SkillConstant;
import fpt.edugen_be.dto.request.SkillRequest;
import fpt.edugen_be.dto.response.SkillResponse;
import fpt.edugen_be.entity.Skill;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.SkillRepository;
import fpt.edugen_be.service.SkillService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class SkillServiceImpl implements SkillService {

    private final SkillRepository skillRepository;

    @Override
    public List<SkillResponse> getAll() {
        return skillRepository.findByIsDeletedFalseOrderByDisplayOrder().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public SkillResponse getById(Long id) {
        log.info(SkillConstant.LOG_INFO_SHOWING_SKILL, id);
        Skill skill = getSkillEntityById(id);
        return mapToResponse(skill);
    }

    @Override
    public SkillResponse create(SkillRequest request) {
        log.info(SkillConstant.LOG_INFO_CREATING_SKILL, request.getName());
        
        Skill existingByName = skillRepository.findByNameAndIsDeletedFalse(request.getName());
        if (existingByName != null) {
            log.warn(SkillConstant.LOG_FAILED_CREATE_SKILL, request.getName());
            throw new IllegalStateException(SkillConstant.MESSAGE_FAILED_INVALID_SKILL_ALREADY_EXISTS);
        }

        Skill skill = mapToEntity(request);
        skill.setDeleted(false);
        skill.setActive(true);
        
        Skill savedSkill = skillRepository.save(skill);
        log.info(SkillConstant.LOG_SUCCESS_CREATE_SKILL, savedSkill.getId());
        return mapToResponse(savedSkill);
    }

    @Override
    public SkillResponse update(Long id, SkillRequest request) {
        log.info(SkillConstant.LOG_INFO_UPDATING_SKILL, id);
        
        Skill skill = getSkillEntityById(id);

        if (!skill.getName().equals(request.getName())) {
            Skill existing = skillRepository.findByNameAndIsDeletedFalse(request.getName());
            if (existing != null && !existing.getId().equals(id)) {
                log.warn(SkillConstant.LOG_FAILED_UPDATE_SKILL, request.getName());
                throw new IllegalStateException(SkillConstant.MESSAGE_FAILED_INVALID_SKILL_ALREADY_EXISTS);
            }
        }

        mapUpdateToEntity(request, skill);
        
        Skill updatedSkill = skillRepository.save(skill);
        log.info(SkillConstant.LOG_SUCCESS_UPDATE_SKILL, updatedSkill.getId());
        return mapToResponse(updatedSkill);
    }

    @Override
    public void delete(Long id) {
        log.info(SkillConstant.LOG_INFO_DELETING_SKILL, id);
        
        Skill skill = getSkillEntityById(id);
        skill.setDeleted(true);
        skillRepository.save(skill);
        
        log.info(SkillConstant.LOG_SUCCESS_DELETE_SKILL, id);
    }

    @Override
    public SkillResponse restore(Long id) {
        log.info(SkillConstant.LOG_INFO_RESTORING_SKILL, id);
        
        Skill skill = getSkillEntityById(id);
        if (!skill.isDeleted()) {
            log.warn(SkillConstant.LOG_FAILED_RESTORE_SKILL, id);
            throw new IllegalStateException(SkillConstant.MESSAGE_FAILED_INVALID_SKILL_NOT_DELETED);
        }
        skill.setDeleted(false);
        Skill restoredSkill = skillRepository.save(skill);
        log.info(SkillConstant.LOG_SUCCESS_RESTORE_SKILL, restoredSkill.getId());
        return mapToResponse(restoredSkill);
    }

    private Skill getSkillEntityById(Long id) {
        return skillRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> {
                    log.warn(SkillConstant.LOG_FAILED_SKILL_NOT_FOUND, id);
                    return new ResourceNotFoundException(SkillConstant.MESSAGE_FAILED_INVALID_SKILL_NOT_FOUND);
                });
    }

    private Skill mapToEntity(SkillRequest request) {
        return Skill.builder()
                .name(request.getName())
                .displayName(request.getDisplayName())
                .displayOrder(request.getDisplayOrder())
                .build();
    }

    private SkillResponse mapToResponse(Skill skill) {
        return SkillResponse.builder()
                .id(skill.getId())
                .name(skill.getName())
                .displayName(skill.getDisplayName())
                .displayOrder(skill.getDisplayOrder())
                .isDeleted(skill.isDeleted())
                .isActive(skill.isActive())
                .createdAt(skill.getCreatedAt())
                .updatedAt(skill.getUpdatedAt())
                .build();
    }

    private void mapUpdateToEntity(SkillRequest request, Skill skill) {
        skill.setName(request.getName());
        skill.setDisplayName(request.getDisplayName());
        skill.setDisplayOrder(request.getDisplayOrder());
    }
}


