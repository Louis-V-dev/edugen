package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamImportRequest;
import fpt.edugen_be.dto.response.ExamImportResponse;
import fpt.edugen_be.entity.*;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.*;
import fpt.edugen_be.service.ExamImportService;
import fpt.edugen_be.service.ExamService;
import fpt.edugen_be.util.EntityMatcher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ExamImportServiceImpl implements ExamImportService {

    private final ExamRepository examRepository;
    private final ExamService examService;
    private final MatrixRepository matrixRepository;
    private final GradeRepository gradeRepository;
    private final QuestionRepository questionRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final EntityMatcher entityMatcher;

    @Override
    public ExamImportResponse importFromDoc(MultipartFile file, ExamImportRequest request) {
        entityMatcher.resetCounter();

        try (XWPFDocument document = new XWPFDocument(file.getInputStream())) {
            // Parse DOCX to extract exam data
            String examName = extractExamName(document);
            String gradeName = extractGradeName(document);
            String description = extractDescription(document);
            Integer duration = extractDuration(document);

            // Find or create Grade
            Grade grade = null;
            if (gradeName != null) {
                grade = entityMatcher.findOrCreateGrade(gradeName);
            } else if (request.getGradeId() != null) {
                grade = gradeRepository.findById(request.getGradeId())
                        .orElseThrow(() -> new ResourceNotFoundException("Grade not found"));
            }

            // Find or create Matrix if needed
            Matrix matrix = null;
            if (request.getMatrixId() != null) {
                matrix = matrixRepository.findById(request.getMatrixId())
                        .orElseThrow(() -> new ResourceNotFoundException("Matrix not found"));
            } else if (grade != null) {
                // Create a default matrix for this grade
                matrix = createDefaultMatrix(grade, examName);
            }

            if (matrix == null) {
                throw new IllegalArgumentException("Cannot import exam without matrix");
            }

            // Create Exam
            Exam exam = Exam.builder()
                    .matrix(matrix)
                    .grade(grade)
                    .name(examName != null ? examName : "Imported Exam")
                    .description(description)
                    .durationMinutes(duration != null ? duration : 45)
                    .totalPoints(10)
                    .alwaysOpen(true)
                    .shuffleQuestions(false)
                    .shuffleAnswers(false)
                    .allowReviewAnswers(true)
                    .allowInstantResult(true)
                    .build();
            exam.setDeleted(false);
            exam.setActive(false);

            // Parse questions from document
            List<ExamQuestion> examQuestions = parseQuestionsFromDoc(document, exam);
            exam.setExamQuestions(examQuestions);

            Exam savedExam = examRepository.save(exam);

            return ExamImportResponse.builder()
                    .examId(savedExam.getId())
                    .examName(savedExam.getName())
                    .questionsImported(examQuestions.size())
                    .entitiesCreated(entityMatcher.getEntitiesCreatedCount())
                    .message("Exam imported successfully")
                    .build();

        } catch (IOException e) {
            log.error("Error importing exam from DOCX", e);
            throw new RuntimeException("Failed to import exam from DOCX", e);
        }
    }

    @Override
    public ExamImportResponse importFromScorm(MultipartFile file, ExamImportRequest request) {
        // SCORM import is complex - for now, return a basic implementation
        // In a full implementation, you would:
        // 1. Extract ZIP file
        // 2. Parse imsmanifest.xml
        // 3. Extract exam content
        // 4. Import similar to DOCX
        
        throw new UnsupportedOperationException("SCORM import not yet fully implemented");
    }

    @Override
    public ExamImportResponse importFromQti(MultipartFile file, ExamImportRequest request) {
        // QTI import is complex - for now, return a basic implementation
        // In a full implementation, you would:
        // 1. Parse QTI XML
        // 2. Extract assessment items
        // 3. Import similar to DOCX
        
        throw new UnsupportedOperationException("QTI import not yet fully implemented");
    }

    private String extractExamName(XWPFDocument document) {
        // Extract from first paragraph (title)
        if (document.getParagraphs().isEmpty()) {
            return null;
        }
        XWPFParagraph firstPara = document.getParagraphs().get(0);
        String text = firstPara.getText();
        return text != null && !text.isBlank() ? text.trim() : null;
    }

    private String extractGradeName(XWPFDocument document) {
        // Look for grade information in paragraphs
        for (XWPFParagraph para : document.getParagraphs()) {
            String text = para.getText();
            if (text != null && (text.contains("Khối") || text.contains("Grade"))) {
                Pattern pattern = Pattern.compile("(?:Khối|Grade)\\s*(\\d+)", Pattern.CASE_INSENSITIVE);
                Matcher matcher = pattern.matcher(text);
                if (matcher.find()) {
                    return "Grade " + matcher.group(1);
                }
            }
        }
        return null;
    }

    private String extractDescription(XWPFDocument document) {
        // Extract description from second or third paragraph
        if (document.getParagraphs().size() > 1) {
            return document.getParagraphs().get(1).getText();
        }
        return null;
    }

    private Integer extractDuration(XWPFDocument document) {
        // Look for duration information
        for (XWPFParagraph para : document.getParagraphs()) {
            String text = para.getText();
            if (text != null && text.contains("phút")) {
                Pattern pattern = Pattern.compile("(\\d+)\\s*phút", Pattern.CASE_INSENSITIVE);
                Matcher matcher = pattern.matcher(text);
                if (matcher.find()) {
                    return Integer.parseInt(matcher.group(1));
                }
            }
        }
        return null;
    }

    private List<ExamQuestion> parseQuestionsFromDoc(XWPFDocument document, Exam exam) {
        List<ExamQuestion> questions = new ArrayList<>();
        Pattern questionPattern = Pattern.compile("Câu\\s*(\\d+):\\s*(.+)", Pattern.CASE_INSENSITIVE);
        
        int questionOrder = 1;
        for (XWPFParagraph para : document.getParagraphs()) {
            String text = para.getText();
            if (text == null || text.isBlank()) {
                continue;
            }

            Matcher matcher = questionPattern.matcher(text);
            if (matcher.find()) {
                String questionText = matcher.group(2).trim();
                
                // Try to find existing question by text
                QuestionEntity question = questionRepository.findAll().stream()
                        .filter(q -> !q.isDeleted() && questionText.equals(q.getQuestionText()))
                        .findFirst()
                        .orElse(null);

                ExamQuestion examQuestion = ExamQuestion.builder()
                        .exam(exam)
                        .question(question)
                        .questionText(questionText)
                        .displayOrder(questionOrder++)
                        .points(1)
                        .build();
                examQuestion.setDeleted(false);
                examQuestion.setActive(true);
                
                questions.add(examQuestion);
            }
        }

        return questions;
    }

    private Matrix createDefaultMatrix(Grade grade, String examName) {
        Matrix matrix = Matrix.builder()
                .grade(grade)
                .name(examName != null ? examName + " - Matrix" : "Default Matrix")
                .totalQuestions(10)
                .build();
        matrix.setDeleted(false);
        matrix.setActive(true);
        return matrixRepository.save(matrix);
    }
}

