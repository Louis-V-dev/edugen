package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.response.ExamResponse;
import fpt.edugen_be.entity.Exam;
import fpt.edugen_be.entity.ExamQuestion;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.ExamRepository;
import fpt.edugen_be.service.ExamExportService;
import fpt.edugen_be.service.ExamService;
import fpt.edugen_be.util.DocxGenerator;
import fpt.edugen_be.util.QtiXmlGenerator;
import fpt.edugen_be.util.ScormManifestGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Comparator;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class ExamExportServiceImpl implements ExamExportService {

    private final ExamRepository examRepository;
    private final ExamService examService;
    private final DocxGenerator docxGenerator;
    private final ScormManifestGenerator scormManifestGenerator;
    private final QtiXmlGenerator qtiXmlGenerator;

    @Override
    public Resource exportToDoc(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with id: " + examId));

        ExamResponse examResponse = examService.findById(examId);
        List<ExamQuestion> examQuestions = exam.getExamQuestions().stream()
                .filter(eq -> !eq.isDeleted())
                .sorted(Comparator.comparing(eq -> eq.getDisplayOrder() != null ? eq.getDisplayOrder() : 0))
                .toList();

        return docxGenerator.generateExamDoc(examResponse, examQuestions);
    }

    @Override
    public Resource exportToScorm(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with id: " + examId));

        ExamResponse examResponse = examService.findById(examId);
        String examName = examResponse.getName() != null ? examResponse.getName() : "Exam_" + examId;
        String examIdStr = exam.getId().toString();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             ZipOutputStream zos = new ZipOutputStream(baos)) {

            // Add manifest (SCORM 1.2)
            byte[] manifest = scormManifestGenerator.generateScorm12Manifest(examName, examIdStr);
            ZipEntry manifestEntry = new ZipEntry("imsmanifest.xml");
            zos.putNextEntry(manifestEntry);
            zos.write(manifest);
            zos.closeEntry();

            // Add exam document
            Resource examDoc = exportToDoc(examId);
            ZipEntry examEntry = new ZipEntry("exam.docx");
            zos.putNextEntry(examEntry);
            zos.write(examDoc.getInputStream().readAllBytes());
            zos.closeEntry();

            // Add answer key
            Resource answerKey = exportAnswerKey(examId);
            ZipEntry answerEntry = new ZipEntry("answer_key.docx");
            zos.putNextEntry(answerEntry);
            zos.write(answerKey.getInputStream().readAllBytes());
            zos.closeEntry();

            zos.finish();
            return new ByteArrayResource(baos.toByteArray());

        } catch (IOException e) {
            log.error("Error creating SCORM package", e);
            throw new RuntimeException("Failed to create SCORM package", e);
        }
    }

    @Override
    public Resource exportToQti(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with id: " + examId));

        ExamResponse examResponse = examService.findById(examId);
        String examName = examResponse.getName() != null ? examResponse.getName() : "Exam_" + examId;
        String examIdStr = exam.getId().toString();
        int questionCount = exam.getExamQuestions() != null ? 
                (int) exam.getExamQuestions().stream().filter(eq -> !eq.isDeleted()).count() : 0;

        byte[] qtiXml = qtiXmlGenerator.generateQtiAssessment(examName, examIdStr, questionCount);
        return new ByteArrayResource(qtiXml);
    }

    @Override
    public Resource exportAnswerKey(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with id: " + examId));

        ExamResponse examResponse = examService.findById(examId);
        List<ExamQuestion> examQuestions = exam.getExamQuestions().stream()
                .filter(eq -> !eq.isDeleted())
                .sorted(Comparator.comparing(eq -> eq.getDisplayOrder() != null ? eq.getDisplayOrder() : 0))
                .toList();

        return docxGenerator.generateAnswerKeyDoc(examResponse, examQuestions);
    }
}

