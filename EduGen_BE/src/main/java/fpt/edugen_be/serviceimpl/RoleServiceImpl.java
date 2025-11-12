package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.RoleConstant;
import fpt.edugen_be.dto.response.RoleResponse;
import fpt.edugen_be.entity.Role;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.RoleRepository;
import fpt.edugen_be.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;

    @Override
    public List<RoleResponse> findAll() {
        return roleRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public RoleResponse findById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + id));
        return toResponse(role);
    }

    @Override
    public List<String> getAllRoleNames() {
        return roleRepository.findAll().stream()
                .map(Role::getRoleName)
                .toList();
    }

    @Override
    public Role findByRoleName(String roleName) {
        Role role = roleRepository.findByRoleName(roleName);
        if (role == null) {
            throw new ResourceNotFoundException(
                String.format(RoleConstant.MESSAGE_FAILED_ROLE_NOT_FOUND, roleName)
            );
        }
        return role;
    }

    // Mapping method
    private RoleResponse toResponse(Role role) {
        return RoleResponse.builder()
                .roleId(role.getId())
                .roleName(role.getRoleName())
                .build();
    }
}
