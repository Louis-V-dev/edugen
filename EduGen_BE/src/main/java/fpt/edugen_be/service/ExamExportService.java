package fpt.edugen_be.service;

import org.springframework.core.io.Resource;

public interface ExamExportService {
    Resource exportToDoc(Long examId);
    Resource exportToScorm(Long examId);
    Resource exportToQti(Long examId);
    Resource exportAnswerKey(Long examId);
}

