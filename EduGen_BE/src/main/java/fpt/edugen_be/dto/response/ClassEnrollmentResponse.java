package fpt.edugen_be.dto.response;

import fpt.edugen_be.enums.ClassEnrollmentStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class ClassEnrollmentResponse {

    private UUID id;
    private UUID studentId;
    private String studentUsername;
    private String studentEmail;
    private LocalDateTime joinedAt;
    private ClassEnrollmentStatus status;
}

