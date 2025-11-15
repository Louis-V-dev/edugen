package fpt.edugen_be.scheduler;

import fpt.edugen_be.service.ExamService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Scheduled task to automatically sync exam-classroom mappings
 * This ensures that exams are always mapped to the latest classrooms with matching grades
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class ExamClassroomSyncScheduler {

    private final ExamService examService;

    /**
     * Sync exam-classroom mappings every hour
     * This ensures that new classrooms are automatically mapped to existing exams
     */
    @Scheduled(fixedRate = 3600000) // 1 hour = 3600000 milliseconds
    public void syncExamClassroomMappings() {
        log.info("Starting scheduled sync of exam-classroom mappings");
        try {
            examService.syncExamClassroomMappings();
            log.info("Completed scheduled sync of exam-classroom mappings");
        } catch (Exception e) {
            log.error("Error during scheduled sync of exam-classroom mappings", e);
        }
    }
}

