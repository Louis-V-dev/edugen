package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.LevelConstant;
import fpt.edugen_be.dto.request.LevelRequest;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.service.LevelService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class LevelServiceImpl implements LevelService {

    private final LevelRepository levelRepository;

    @Override
    public List<LevelResponse> getAll() {
        return levelRepository.findAll().stream()
                .filter(level -> !level.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    public LevelResponse getById(Long id) {
        log.info(LevelConstant.LOG_INFO_SHOWING_LEVEL, id);
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LevelConstant.LOG_FAILED_LEVEL_NOT_FOUND, id);
                    return new RuntimeException("Level not found with id: " + id);
                });
        return toResponse(level);
    }

    @Override
    public LevelResponse create(LevelRequest request) {
        log.info(LevelConstant.LOG_INFO_CREATING_LEVEL, request.getName());
        Level level = toEntity(request);
        level.setDeleted(false);
        level.setActive(true);
        Level savedLevel = levelRepository.save(level);
        log.info(LevelConstant.LOG_SUCCESS_CREATE_LEVEL, savedLevel.getId());
        return toResponse(savedLevel);
    }

    @Override
    public LevelResponse update(Long id, LevelRequest request) {
        log.info(LevelConstant.LOG_INFO_UPDATING_LEVEL, id);
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LevelConstant.LOG_FAILED_LEVEL_NOT_FOUND, id);
                    return new RuntimeException("Level not found with id: " + id);
                });
        updateEntity(request, level);
        Level updatedLevel = levelRepository.save(level);
        log.info(LevelConstant.LOG_SUCCESS_UPDATE_LEVEL, id);
        return toResponse(updatedLevel);
    }

    @Override
    public void delete(Long id) {
        log.info(LevelConstant.LOG_INFO_DELETING_LEVEL, id);
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LevelConstant.LOG_FAILED_LEVEL_NOT_FOUND, id);
                    return new RuntimeException("Level not found with id: " + id);
                });
        level.setDeleted(true);
        levelRepository.save(level);
        log.info(LevelConstant.LOG_SUCCESS_DELETE_LEVEL, id);
    }

    @Override
    public LevelResponse restore(Long id) {
        log.info(LevelConstant.LOG_INFO_RESTORING_LEVEL, id);
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(LevelConstant.LOG_FAILED_LEVEL_NOT_FOUND, id);
                    return new RuntimeException("Level not found with id: " + id);
                });
        if (!level.isDeleted()) {
            log.warn(LevelConstant.LOG_FAILED_RESTORE_LEVEL, id);
            throw new RuntimeException("Level is not deleted");
        }
        level.setDeleted(false);
        Level restoredLevel = levelRepository.save(level);
        log.info(LevelConstant.LOG_SUCCESS_RESTORE_LEVEL, id);
        return toResponse(restoredLevel);
    }

    @Override
    public Level findLevelByName(String name) {
        return levelRepository.findByName(name).orElse(null);
    }

    private Level toEntity(LevelRequest request) {
        return Level.builder()
                .name(request.getName())
                .build();
    }

    private LevelResponse toResponse(Level level) {
        return LevelResponse.builder()
                .id(level.getId())
                .name(level.getName())
                .displayOrder(level.getDisplayOrder())
                .isDeleted(level.isDeleted())
                .isActive(level.isActive())
                .build();
    }

    private void updateEntity(LevelRequest request, Level level) {
        level.setName(request.getName());
    }
}

