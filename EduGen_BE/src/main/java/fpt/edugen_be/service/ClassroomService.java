package fpt.edugen_be.service;

import fpt.edugen_be.dto.request.ClassroomAddStudentRequest;
import fpt.edugen_be.dto.request.ClassroomCreateRequest;
import fpt.edugen_be.dto.request.ClassroomJoinRequest;
import fpt.edugen_be.dto.request.ClassroomUpdateRequest;
import fpt.edugen_be.dto.response.ClassEnrollmentResponse;
import fpt.edugen_be.dto.response.ClassroomDetailResponse;
import fpt.edugen_be.dto.response.ClassroomResponse;
import fpt.edugen_be.dto.response.ClassroomSummaryResponse;

import java.util.List;
import java.util.UUID;

public interface ClassroomService {

    ClassroomResponse createClassroom(ClassroomCreateRequest request);

    ClassroomResponse updateClassroom(UUID id, ClassroomUpdateRequest request);

    void deleteClassroom(UUID id);

    List<ClassroomResponse> getTeacherClassrooms();

    ClassroomDetailResponse getClassroomDetail(UUID id);

    List<ClassroomSummaryResponse> searchClassrooms(String keyword);

    void joinClassroom(UUID classroomId, ClassroomJoinRequest request);

    List<ClassroomResponse> getStudentClassrooms();

    List<ClassEnrollmentResponse> getClassroomEnrollments(UUID classroomId);

    ClassEnrollmentResponse addStudentByEmail(UUID classroomId, ClassroomAddStudentRequest request);

    void removeStudent(UUID classroomId, UUID studentId);
}

