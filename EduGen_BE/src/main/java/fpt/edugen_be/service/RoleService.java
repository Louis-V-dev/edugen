package fpt.edugen_be.service;

import fpt.edugen_be.dto.response.RoleResponse;
import fpt.edugen_be.entity.Role;

import java.util.List;

public interface RoleService {

    List<RoleResponse> findAll();

    RoleResponse findById(Long id);

    List<String> getAllRoleNames();

    Role findByRoleName(String roleName);
}
