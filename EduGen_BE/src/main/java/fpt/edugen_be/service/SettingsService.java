package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.SettingsRequestDTO;
import fpt.edugen_be.dto.response.SettingsResponseDTO;

import java.util.List;
import java.util.Optional;

public interface SettingsService {
    List<SettingsResponseDTO> getAll();
    SettingsResponseDTO getById(Long id);
    Optional<SettingsResponseDTO> getBySectionKey(String sectionKey);
    SettingsResponseDTO create(SettingsRequestDTO request);
    SettingsResponseDTO update(Long id, SettingsRequestDTO request);
    SettingsResponseDTO updateBySectionKey(String sectionKey, SettingsRequestDTO request);
    void delete(Long id);
    SettingsResponseDTO restore(Long id);
}

