package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.constant.CurriculumConstant;
import fpt.edugen_be.constant.GradeConstant;
import fpt.edugen_be.constant.TopicConstant;
import fpt.edugen_be.dto.request.TopicRequest;
import fpt.edugen_be.dto.response.TopicResponse;
import fpt.edugen_be.entity.CurriculumSemester;
import fpt.edugen_be.entity.Grade;
import fpt.edugen_be.entity.Topic;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.CurriculumSemesterRepository;
import fpt.edugen_be.repository.GradeRepository;
import fpt.edugen_be.repository.TopicRepository;
import fpt.edugen_be.service.TopicService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TopicServiceImpl implements TopicService {

    private final TopicRepository topicRepository;
    private final GradeRepository gradeRepository;
    private final CurriculumSemesterRepository curriculumSemesterRepository;

    @Override
    public List<TopicResponse> getAll(Long gradeId, Long semesterId) {
        log.info("Getting all topics with gradeId: {} and semesterId: {}", gradeId, semesterId);
        
        List<Topic> topics;
        
        if (semesterId != null) {
            topics = topicRepository.findByIsDeletedFalseAndCurriculumSemester_IdOrderByTopicOrder(semesterId);
        } else if (gradeId != null) {
            topics = topicRepository.findAll().stream()
                    .filter(topic -> !topic.isDeleted() && topic.getGrade().getGradeId().equals(gradeId))
                    .sorted((t1, t2) -> Integer.compare(
                            t1.getTopicOrder() != null ? t1.getTopicOrder() : 0,
                            t2.getTopicOrder() != null ? t2.getTopicOrder() : 0))
                    .collect(Collectors.toList());
        } else {
            topics = topicRepository.findAll().stream()
                    .filter(topic -> !topic.isDeleted())
                    .sorted((t1, t2) -> Integer.compare(
                            t1.getTopicOrder() != null ? t1.getTopicOrder() : 0,
                            t2.getTopicOrder() != null ? t2.getTopicOrder() : 0))
                    .collect(Collectors.toList());
        }
        
        return topics.stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public TopicResponse getById(Long id) {
        log.info(TopicConstant.LOG_INFO_SHOWING_TOPIC, id);
        Topic topic = getTopicEntityById(id);
        return toResponse(topic);
    }

    @Override
    public TopicResponse create(TopicRequest request) {
        log.info(TopicConstant.LOG_INFO_CREATING_TOPIC, request.getTopicName());

        Grade grade = gradeRepository.findById(request.getGradeId())
                .orElseThrow(() -> {
                    log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                    return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                });

        CurriculumSemester curriculumSemester = curriculumSemesterRepository.findByIdAndIsDeletedFalse(
                request.getCurriculumSemesterId())
                .orElseThrow(() -> {
                    log.warn(CurriculumConstant.LOG_FAILED_CURRICULUM_NOT_FOUND, request.getCurriculumSemesterId());
                    return new ResourceNotFoundException("Không tìm thấy học kỳ của giáo trình");
                });

        // Verify curriculum semester belongs to the grade
        if (curriculumSemester.getCurriculum() != null && 
            !curriculumSemester.getCurriculum().getGrade().getGradeId().equals(request.getGradeId())) {
            log.warn("CurriculumSemester does not belong to the specified grade");
            throw new IllegalArgumentException("Học kỳ không thuộc khối lớp được chỉ định");
        }

        Topic topic = Topic.builder()
                .topicName(request.getTopicName())
                .topicOrder(request.getTopicOrder())
                .description(request.getDescription())
                .grade(grade)
                .curriculumSemester(curriculumSemester)
                .build();
        topic.setDeleted(false);
        topic.setActive(true);

        Topic savedTopic = topicRepository.save(topic);
        log.info(TopicConstant.LOG_SUCCESS_CREATE_TOPIC, savedTopic.getId());
        
        return toResponse(savedTopic);
    }

    @Override
    public TopicResponse update(Long id, TopicRequest request) {
        log.info(TopicConstant.LOG_INFO_UPDATING_TOPIC, id);

        Topic topic = getTopicEntityById(id);

        if (request.getGradeId() != null) {
            Grade grade = gradeRepository.findById(request.getGradeId())
                    .orElseThrow(() -> {
                        log.warn(GradeConstant.LOG_FAILED_GRADE_NOT_FOUND, request.getGradeId());
                        return new ResourceNotFoundException(GradeConstant.MESSAGE_FAILED_INVALID_GRADE_NOT_FOUND);
                    });
            topic.setGrade(grade);
        }

        if (request.getCurriculumSemesterId() != null) {
            CurriculumSemester curriculumSemester = curriculumSemesterRepository.findByIdAndIsDeletedFalse(
                    request.getCurriculumSemesterId())
                    .orElseThrow(() -> {
                        log.warn(CurriculumConstant.LOG_FAILED_CURRICULUM_NOT_FOUND, request.getCurriculumSemesterId());
                        return new ResourceNotFoundException("Không tìm thấy học kỳ của giáo trình");
                    });
            topic.setCurriculumSemester(curriculumSemester);
        }

        if (request.getTopicName() != null) {
            topic.setTopicName(request.getTopicName());
        }
        if (request.getTopicOrder() != null) {
            topic.setTopicOrder(request.getTopicOrder());
        }
        if (request.getDescription() != null) {
            topic.setDescription(request.getDescription());
        }

        Topic updatedTopic = topicRepository.save(topic);
        log.info(TopicConstant.LOG_SUCCESS_UPDATE_TOPIC, updatedTopic.getId());
        
        return toResponse(updatedTopic);
    }

    @Override
    public void delete(Long id) {
        log.info(TopicConstant.LOG_INFO_DELETING_TOPIC, id);
        Topic topic = getTopicEntityById(id);
        topic.setDeleted(true);
        topicRepository.save(topic);
        log.info(TopicConstant.LOG_SUCCESS_DELETE_TOPIC, id);
    }

    @Override
    public void restore(Long id) {
        log.info(TopicConstant.LOG_INFO_RESTORING_TOPIC, id);
        Topic topic = topicRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn(TopicConstant.LOG_FAILED_TOPIC_NOT_FOUND, id);
                    return new ResourceNotFoundException(TopicConstant.MESSAGE_FAILED_TOPIC_NOT_FOUND);
                });

        if (!topic.isDeleted()) {
            log.warn(TopicConstant.LOG_FAILED_RESTORE_TOPIC, id);
            throw new IllegalArgumentException(TopicConstant.MESSAGE_FAILED_INVALID_TOPIC_NOT_DELETED);
        }

        topic.setDeleted(false);
        topicRepository.save(topic);
        log.info(TopicConstant.LOG_SUCCESS_RESTORE_TOPIC, id);
    }

    private Topic getTopicEntityById(Long id) {
        return topicRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> {
                    log.warn(TopicConstant.LOG_FAILED_TOPIC_NOT_FOUND, id);
                    return new ResourceNotFoundException(TopicConstant.MESSAGE_FAILED_TOPIC_NOT_FOUND);
                });
    }

    private TopicResponse toResponse(Topic topic) {
        return TopicResponse.builder()
                .id(topic.getId())
                .gradeId(topic.getGrade() != null ? topic.getGrade().getGradeId() : null)
                .gradeName(topic.getGrade() != null ? topic.getGrade().getGradeName() : null)
                .curriculumSemesterId(topic.getCurriculumSemester() != null ? topic.getCurriculumSemester().getId() : null)
                .semesterNumber(topic.getCurriculumSemester() != null ? topic.getCurriculumSemester().getSemesterNumber() : null)
                .semesterName(topic.getCurriculumSemester() != null ? "Học kỳ " + topic.getCurriculumSemester().getSemesterNumber() : null)
                .topicName(topic.getTopicName())
                .topicOrder(topic.getTopicOrder())
                .description(topic.getDescription())
                .totalLessons(topic.getLessons() != null ? topic.getLessons().size() : 0)
                .build();
    }
}

