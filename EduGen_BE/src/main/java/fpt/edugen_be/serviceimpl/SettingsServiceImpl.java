package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.SettingsConstant;
import fpt.edugen_be.dto.request.SettingsRequestDTO;
import fpt.edugen_be.dto.response.SettingsResponseDTO;
import fpt.edugen_be.entity.Settings;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.SettingsRepository;
import fpt.edugen_be.service.SettingsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class SettingsServiceImpl implements SettingsService {

    private final SettingsRepository settingsRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SettingsResponseDTO> getAll() {
        return settingsRepository.findAll().stream()
                .filter(settings -> !settings.getIsDeleted())
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public SettingsResponseDTO getById(Long id) {
        log.info(SettingsConstant.LOG_INFO_SHOWING_SETTINGS, id);
        Settings settings = getSettingsEntityById(id);
        return toResponse(settings);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SettingsResponseDTO> getBySectionKey(String sectionKey) {
        log.info(SettingsConstant.LOG_INFO_SHOWING_SETTINGS_BY_KEY, sectionKey);
        return settingsRepository.findBySectionKey(sectionKey)
                .filter(settings -> !settings.getIsDeleted())
                .map(this::toResponse);
    }

    @Override
    public SettingsResponseDTO create(SettingsRequestDTO request) {
        log.info(SettingsConstant.LOG_INFO_CREATING_SETTINGS, request.getSectionKey());
        
        if (settingsRepository.findBySectionKey(request.getSectionKey()).isPresent()) {
            log.warn(SettingsConstant.LOG_FAILED_SETTINGS_NOT_FOUND_BY_KEY, request.getSectionKey());
            throw new IllegalStateException(SettingsConstant.MESSAGE_FAILED_INVALID_SECTION_KEY_EXISTS);
        }
        
        Settings settings = toEntity(request);
        settings.setIsDeleted(false);
        settings.setIsActive(true);
        Settings savedSettings = settingsRepository.save(settings);
        log.info(SettingsConstant.LOG_SUCCESS_CREATE_SETTINGS, savedSettings.getId());
        return toResponse(savedSettings);
    }

    @Override
    public SettingsResponseDTO update(Long id, SettingsRequestDTO request) {
        log.info(SettingsConstant.LOG_INFO_UPDATING_SETTINGS, id);
        
        Settings settings = getSettingsEntityById(id);
        
        if (settings.getIsDeleted()) {
            log.warn(SettingsConstant.LOG_FAILED_SETTINGS_NOT_FOUND, id);
            throw new IllegalStateException(SettingsConstant.MESSAGE_FAILED_INVALID_UPDATE_DELETED);
        }
        
        updateEntity(request, settings);
        settingsRepository.save(settings);
        log.info(SettingsConstant.LOG_SUCCESS_UPDATE_SETTINGS, id);
        return toResponse(settings);
    }

    @Override
    public SettingsResponseDTO updateBySectionKey(String sectionKey, SettingsRequestDTO request) {
        log.info(SettingsConstant.LOG_INFO_UPDATING_SETTINGS, sectionKey);
        Optional<Settings> existingSettings = settingsRepository.findBySectionKey(sectionKey);
        
        if (existingSettings.isEmpty() || existingSettings.get().getIsDeleted()) {
            // Create new if not exists
            return create(request);
        }
        
        Settings settings = existingSettings.get();
        updateEntity(request, settings);
        settingsRepository.save(settings);
        log.info(SettingsConstant.LOG_SUCCESS_UPDATE_SETTINGS, settings.getId());
        return toResponse(settings);
    }

    @Override
    public void delete(Long id) {
        log.info(SettingsConstant.LOG_INFO_DELETING_SETTINGS, id);
        
        Settings settings = getSettingsEntityById(id);
        settings.setIsDeleted(true);
        settingsRepository.save(settings);
        
        log.info(SettingsConstant.LOG_SUCCESS_DELETE_SETTINGS, id);
    }

    @Override
    public SettingsResponseDTO restore(Long id) {
        log.info(SettingsConstant.LOG_INFO_RESTORING_SETTINGS, id);
        
        Settings settings = getSettingsEntityById(id);
        if (!settings.getIsDeleted()) {
            log.warn(SettingsConstant.LOG_FAILED_RESTORE_SETTINGS, id);
            throw new IllegalStateException(SettingsConstant.MESSAGE_FAILED_INVALID_SETTINGS_NOT_DELETED);
        }
        settings.setIsDeleted(false);
        settingsRepository.save(settings);
        
        log.info(SettingsConstant.LOG_SUCCESS_RESTORE_SETTINGS, id);
        return toResponse(settings);
    }

    private Settings getSettingsEntityById(Long id) {
        return settingsRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(SettingsConstant.LOG_FAILED_SETTINGS_NOT_FOUND, id);
                    return new ResourceNotFoundException(SettingsConstant.MESSAGE_FAILED_INVALID_SETTINGS_NOT_FOUND);
                });
    }

    private Settings toEntity(SettingsRequestDTO request) {
        return Settings.builder()
                .sectionKey(request.getSectionKey())
                .sectionName(request.getSectionName())
                .contentJson(request.getContentJson())
                .build();
    }

    private SettingsResponseDTO toResponse(Settings settings) {
        return SettingsResponseDTO.builder()
                .id(settings.getId())
                .sectionKey(settings.getSectionKey())
                .sectionName(settings.getSectionName())
                .contentJson(settings.getContentJson())
                .isDeleted(settings.getIsDeleted())
                .isActive(settings.getIsActive())
                .createdAt(settings.getCreatedAt())
                .updatedAt(settings.getUpdatedAt())
                .createdBy(settings.getCreatedBy())
                .updatedBy(settings.getUpdatedBy())
                .build();
    }

    private void updateEntity(SettingsRequestDTO request, Settings settings) {
        if (request.getSectionName() != null) {
            settings.setSectionName(request.getSectionName());
        }
        if (request.getContentJson() != null) {
            settings.setContentJson(request.getContentJson());
        }
    }
}

