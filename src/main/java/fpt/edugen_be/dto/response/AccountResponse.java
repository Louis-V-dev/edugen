package fpt.edugen_be.dto.response;

import lombok.*;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccountResponse {
    private UUID id;
    private String username;
    private String email;
    private String roleName;
    private boolean deleted;
}

