package fpt.edugen_be.dto.response;

import fpt.edugen_be.enums.ClassEnrollmentStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ClassEnrollmentResponse {

    private Long id;
    private Long studentId;
    private String studentUsername;
    private String studentEmail;
    private LocalDateTime joinedAt;
    private ClassEnrollmentStatus status;
}

