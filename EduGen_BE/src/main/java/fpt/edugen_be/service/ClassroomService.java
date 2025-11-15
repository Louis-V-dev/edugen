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
public interface ClassroomService {

    ClassroomResponse createClassroom(ClassroomCreateRequest request);

    ClassroomResponse updateClassroom(Long id, ClassroomUpdateRequest request);

    void deleteClassroom(Long id);

    List<ClassroomResponse> getTeacherClassrooms();

    ClassroomDetailResponse getClassroomDetail(Long id);

    List<ClassroomSummaryResponse> searchClassrooms(String keyword);

    void joinClassroom(Long classroomId, ClassroomJoinRequest request);

    List<ClassroomResponse> getStudentClassrooms();

    List<ClassEnrollmentResponse> getClassroomEnrollments(Long classroomId);

    ClassEnrollmentResponse addStudentByEmail(Long classroomId, ClassroomAddStudentRequest request);

    void removeStudent(Long classroomId, Long studentId);

    List<ClassroomResponse> getClassroomsByStudentId(Long studentId);

    List<ClassroomResponse> getClassroomsByTeacherId(Long teacherId);

    List<ClassEnrollmentResponse> getClassroomEnrollmentsForStudent(Long classroomId);
}

