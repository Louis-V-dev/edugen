package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.LevelRequest;
import fpt.edugen_be.dto.response.LevelResponse;
import fpt.edugen_be.entity.Level;
import fpt.edugen_be.repository.LevelRepository;
import fpt.edugen_be.service.LevelService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LevelServiceImpl implements LevelService {

    private final LevelRepository levelRepository;

    @Override
    @Transactional(readOnly = true)
    public List<LevelResponse> findAll() {
        return levelRepository.findAll().stream()
                .filter(level -> !level.isDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public LevelResponse findById(Long id) {
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Level not found with id: " + id));
        return toResponse(level);
    }

    @Override
    public LevelResponse create(LevelRequest request) {
        Level level = toEntity(request);
        // Set default values
        level.setDeleted(false);
        level.setActive(true);
        Level savedLevel = levelRepository.save(level);
        return toResponse(savedLevel);
    }

    @Override
    public LevelResponse update(Long id, LevelRequest request) {
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Level not found with id: " + id));
        updateEntity(request, level);
        Level updatedLevel = levelRepository.save(level);
        return toResponse(updatedLevel);
    }

    @Override
    public void delete(Long id) {
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Level not found with id: " + id));
        level.setDeleted(true);
        levelRepository.save(level);
    }

    @Override
    public LevelResponse restore(Long id) {
        Level level = levelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Level not found with id: " + id));
        if (!level.isDeleted()) {
            throw new RuntimeException("Level is not deleted");
        }
        level.setDeleted(false);
        Level restoredLevel = levelRepository.save(level);
        return toResponse(restoredLevel);
    }

    // Mapping methods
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
