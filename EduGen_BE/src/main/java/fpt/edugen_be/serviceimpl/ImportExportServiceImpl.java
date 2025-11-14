package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamImportRequest;
import fpt.edugen_be.dto.request.MatrixImportRequest;
import fpt.edugen_be.dto.response.ExamImportResponse;
import fpt.edugen_be.dto.response.ExamResponse;
import fpt.edugen_be.dto.response.MatrixImportResponse;
import fpt.edugen_be.dto.response.MatrixResponse;
import fpt.edugen_be.entity.*;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.exception.ResourceNotFoundException;
import fpt.edugen_be.repository.*;
import fpt.edugen_be.service.ExamService;
import fpt.edugen_be.service.ImportExportService;
import fpt.edugen_be.service.MatrixService;
import fpt.edugen_be.util.DocxGenerator;
import fpt.edugen_be.util.EntityMatcher;
import fpt.edugen_be.util.ExcelGenerator;
import fpt.edugen_be.util.QtiXmlGenerator;
import fpt.edugen_be.util.ScormManifestGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * Unified service implementation for import and export operations
 * Combines ExamImportService, ExamExportService, MatrixImportService, and MatrixExportService
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ImportExportServiceImpl implements ImportExportService {

    // Repositories
    private final ExamRepository examRepository;
    private final MatrixRepository matrixRepository;
    private final GradeRepository gradeRepository;
    private final LevelRepository levelRepository;
    private final SkillRepository skillRepository;
    private final TopicRepository topicRepository;
    private final QuestionRepository questionRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final CurriculumSemesterRepository curriculumSemesterRepository;

    // Services
    private final ExamService examService;
    private final MatrixService matrixService;

    // Utilities
    private final EntityMatcher entityMatcher;
    private final DocxGenerator docxGenerator;
    private final ExcelGenerator excelGenerator;
    private final ScormManifestGenerator scormManifestGenerator;
    private final QtiXmlGenerator qtiXmlGenerator;

    // ========== Exam Export Methods ==========

    @Override
    @Transactional(readOnly = true)
    public Resource exportExamToDoc(Long examId) {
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
    @Transactional(readOnly = true)
    public Resource exportExamToScorm(Long examId) {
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
            Resource examDoc = exportExamToDoc(examId);
            ZipEntry examEntry = new ZipEntry("exam.docx");
            zos.putNextEntry(examEntry);
            zos.write(examDoc.getInputStream().readAllBytes());
            zos.closeEntry();

            // Add answer key
            Resource answerKey = exportExamAnswerKey(examId);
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
    @Transactional(readOnly = true)
    public Resource exportExamToQti(Long examId) {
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
    @Transactional(readOnly = true)
    public Resource exportExamAnswerKey(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with id: " + examId));

        ExamResponse examResponse = examService.findById(examId);
        List<ExamQuestion> examQuestions = exam.getExamQuestions().stream()
                .filter(eq -> !eq.isDeleted())
                .sorted(Comparator.comparing(eq -> eq.getDisplayOrder() != null ? eq.getDisplayOrder() : 0))
                .toList();

        return docxGenerator.generateAnswerKeyDoc(examResponse, examQuestions);
    }

    // ========== Exam Import Methods ==========

    @Override
    @Transactional
    public ExamImportResponse importExamFromDoc(MultipartFile file, ExamImportRequest request) {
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
    @Transactional
    public ExamImportResponse importExamFromScorm(MultipartFile file, ExamImportRequest request) {
        // SCORM import is complex - for now, return a basic implementation
        // In a full implementation, you would:
        // 1. Extract ZIP file
        // 2. Parse imsmanifest.xml
        // 3. Extract exam content
        // 4. Import similar to DOCX
        
        throw new UnsupportedOperationException("SCORM import not yet fully implemented");
    }

    @Override
    @Transactional
    public ExamImportResponse importExamFromQti(MultipartFile file, ExamImportRequest request) {
        // QTI import is complex - for now, return a basic implementation
        // In a full implementation, you would:
        // 1. Parse QTI XML
        // 2. Extract assessment items
        // 3. Import similar to DOCX
        
        throw new UnsupportedOperationException("QTI import not yet fully implemented");
    }

    // ========== Matrix Export Methods ==========

    @Override
    @Transactional(readOnly = true)
    public Resource exportMatrixToExcel(Long matrixId) {
        matrixRepository.findById(matrixId)
                .orElseThrow(() -> new ResourceNotFoundException("Matrix not found with id: " + matrixId));

        MatrixResponse matrix = matrixService.getById(matrixId);
        return excelGenerator.generateMatrixExcel(matrix);
    }

    // ========== Matrix Import Methods ==========

    @Override
    @Transactional
    public MatrixImportResponse importMatrixFromExcel(MultipartFile file, MatrixImportRequest request) {
        entityMatcher.resetCounter();

        try (XSSFWorkbook workbook = new XSSFWorkbook(file.getInputStream())) {
            // Read matrix information from first sheet
            Sheet infoSheet = workbook.getSheetAt(0);
            if (infoSheet == null) {
                throw new IllegalArgumentException("Excel file must contain at least one sheet");
            }

            // Extract matrix information
            // Excel format: Row 0 = Title, Row 1 = empty, Row 2 = "Tên ma trận:", Row 3 = "Khối:", etc.
            // Values are in column 1 (index 1)
            String matrixName = extractCellValue(infoSheet, 2, 1); // Row 2, Col 1 (value after "Tên ma trận:")
            String gradeName = extractCellValue(infoSheet, 3, 1); // Row 3, Col 1 (value after "Khối:")
            String assessmentTypeStr = extractCellValue(infoSheet, 4, 1); // Row 4, Col 1 (value after "Loại đánh giá:")
            String totalQuestionsStr = extractCellValue(infoSheet, 5, 1); // Row 5, Col 1 (value after "Tổng số câu hỏi:")

            // Find or create Grade
            Grade grade = null;
            if (gradeName != null && !gradeName.isBlank()) {
                grade = entityMatcher.findOrCreateGrade(gradeName);
            }

            if (grade == null) {
                throw new IllegalArgumentException("Grade is required for matrix import");
            }

            // Parse assessment type - map Vietnamese display names to enum
            AssessmentType assessmentType = parseAssessmentType(assessmentTypeStr);

            // Parse total questions
            Integer totalQuestions = parseTotalQuestions(totalQuestionsStr);

            // Create Matrix
            Matrix matrix = Matrix.builder()
                    .grade(grade)
                    .name(matrixName != null ? matrixName : "Imported Matrix")
                    .assessmentType(assessmentType)
                    .totalQuestions(totalQuestions)
                    .build();
            matrix.setDeleted(false);
            matrix.setActive(true);

            // Parse percentages from percentage sheet if available
            MatrixPercentage percentage = parsePercentages(workbook);
            matrix.setPercentage(percentage);

            // Parse details from details sheet
            List<MatrixDetail> details = parseMatrixDetails(workbook, matrix, grade);
            matrix.setDetails(details);

            Matrix savedMatrix = matrixRepository.save(matrix);

            return MatrixImportResponse.builder()
                    .matrixId(savedMatrix.getId())
                    .matrixName(savedMatrix.getName())
                    .detailsImported(details.size())
                    .entitiesCreated(entityMatcher.getEntitiesCreatedCount())
                    .message("Matrix imported successfully")
                    .build();

        } catch (IOException e) {
            log.error("Error importing matrix from Excel", e);
            throw new RuntimeException("Failed to import matrix from Excel", e);
        }
    }

    // ========== Private Helper Methods ==========

    // Exam import helpers
    private String extractExamName(XWPFDocument document) {
        if (document.getParagraphs().isEmpty()) {
            return null;
        }
        XWPFParagraph firstPara = document.getParagraphs().get(0);
        String text = firstPara.getText();
        return text != null && !text.isBlank() ? text.trim() : null;
    }

    private String extractGradeName(XWPFDocument document) {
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
        if (document.getParagraphs().size() > 1) {
            return document.getParagraphs().get(1).getText();
        }
        return null;
    }

    private Integer extractDuration(XWPFDocument document) {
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

    // Matrix import helpers
    private String extractCellValue(Sheet sheet, int rowNum, int colNum) {
        Row row = sheet.getRow(rowNum);
        if (row == null) {
            return null;
        }
        Cell cell = row.getCell(colNum);
        if (cell == null) {
            return null;
        }
        return getCellValueAsString(cell);
    }

    private String getCellValueAsString(Cell cell) {
        if (cell == null) {
            return null;
        }
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getDateCellValue().toString();
                } else {
                    return String.valueOf((long) cell.getNumericCellValue());
                }
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                return cell.getCellFormula();
            default:
                return null;
        }
    }

    private AssessmentType parseAssessmentType(String assessmentTypeStr) {
        if (assessmentTypeStr == null || assessmentTypeStr.isBlank()) {
            return AssessmentType.PERIOD; // Default
        }

        String normalized = assessmentTypeStr.trim();
        // Map Vietnamese display names to enum values
        if (normalized.equalsIgnoreCase("Kiểm tra miệng")) {
            return AssessmentType.ORAL;
        } else if (normalized.equalsIgnoreCase("Kiểm tra 15 phút")) {
            return AssessmentType.FIFTEEN_MINUTE;
        } else if (normalized.equalsIgnoreCase("Kiểm tra 1 tiết") || normalized.equalsIgnoreCase("Kiểm tra định kỳ")) {
            return AssessmentType.PERIOD;
        } else if (normalized.equalsIgnoreCase("Kiểm tra giữa kỳ")) {
            return AssessmentType.MIDTERM;
        } else if (normalized.equalsIgnoreCase("Kiểm tra cuối kỳ")) {
            return AssessmentType.FINAL;
        } else if (normalized.equalsIgnoreCase("Đánh giá thường xuyên")) {
            return AssessmentType.FORMATIVE;
        } else if (normalized.equalsIgnoreCase("Đánh giá định kỳ")) {
            return AssessmentType.SUMMATIVE;
        } else {
            // Try enum name or shorthand
            try {
                return AssessmentType.fromString(normalized);
            } catch (IllegalArgumentException e) {
                log.warn("Invalid assessment type: {}, using default", assessmentTypeStr);
                return AssessmentType.PERIOD;
            }
        }
    }

    private Integer parseTotalQuestions(String totalQuestionsStr) {
        if (totalQuestionsStr == null || totalQuestionsStr.isBlank()) {
            return 10; // Default
        }
        try {
            return Integer.parseInt(totalQuestionsStr.trim());
        } catch (NumberFormatException e) {
            log.warn("Invalid total questions: {}", totalQuestionsStr);
            return 10; // Default
        }
    }

    private MatrixPercentage parsePercentages(XSSFWorkbook workbook) {
        Sheet percentageSheet = null;
        for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
            if (workbook.getSheetName(i).toLowerCase().contains("tỷ lệ") || 
                workbook.getSheetName(i).toLowerCase().contains("percentage")) {
                percentageSheet = workbook.getSheetAt(i);
                break;
            }
        }

        if (percentageSheet == null) {
            return null;
        }

        MatrixPercentage.MatrixPercentageBuilder builder = MatrixPercentage.builder();

        // Excel format: Row 0 = Title, Row 1 = empty, Row 2 = Headers, Row 3+ = Data
        // Find header row first
        int headerRow = -1;
        for (int i = 0; i <= percentageSheet.getLastRowNum() && i < 5; i++) {
            Row row = percentageSheet.getRow(i);
            if (row == null) continue;
            String firstCell = getCellValueAsString(row.getCell(0));
            if (firstCell != null && (firstCell.contains("Loại") || firstCell.contains("Type"))) {
                headerRow = i;
                break;
            }
        }
        
        if (headerRow == -1) {
            log.warn("Could not find header row in percentage sheet");
            return null;
        }

        // Parse percentage values from sheet (start after header row)
        for (int i = headerRow + 1; i <= percentageSheet.getLastRowNum(); i++) {
            Row row = percentageSheet.getRow(i);
            if (row == null) continue;

            String label = getCellValueAsString(row.getCell(0));
            String valueStr = getCellValueAsString(row.getCell(1));

            if (label == null || label.isBlank()) continue; // Skip empty rows
            if (valueStr == null || valueStr.isBlank()) continue; // Skip rows without values

            try {
                // Remove % sign and parse
                String cleanValue = valueStr.replace("%", "").trim();
                if (cleanValue.isEmpty()) {
                    continue; // Skip empty values only (allow 0)
                }
                Double value = Double.parseDouble(cleanValue);

                // Match labels (case-insensitive, exact match)
                String normalizedLabel = label.trim();
                if (normalizedLabel.equalsIgnoreCase("Đọc") || normalizedLabel.equalsIgnoreCase("Reading")) {
                    builder.percentageReading(value);
                    log.debug("Parsed percentageReading: {}", value);
                } else if (normalizedLabel.equalsIgnoreCase("Viết") || normalizedLabel.equalsIgnoreCase("Writing")) {
                    builder.percentageWriting(value);
                    log.debug("Parsed percentageWriting: {}", value);
                } else if (normalizedLabel.equalsIgnoreCase("Nhận biết") || normalizedLabel.equalsIgnoreCase("Recognition")) {
                    builder.percentageRecognition(value);
                    log.debug("Parsed percentageRecognition: {}", value);
                } else if (normalizedLabel.equalsIgnoreCase("Thông hiểu") || normalizedLabel.equalsIgnoreCase("Understanding")) {
                    builder.percentageUnderstanding(value);
                    log.debug("Parsed percentageUnderstanding: {}", value);
                } else if (normalizedLabel.equalsIgnoreCase("Vận dụng") && !normalizedLabel.toLowerCase().contains("cao")) {
                    builder.percentageApplication(value);
                    log.debug("Parsed percentageApplication: {}", value);
                } else if (normalizedLabel.equalsIgnoreCase("Vận dụng cao") || normalizedLabel.equalsIgnoreCase("High Application")) {
                    builder.percentageHighApplication(value);
                    log.debug("Parsed percentageHighApplication: {}", value);
                } else if (normalizedLabel.equalsIgnoreCase("Trắc nghiệm") || normalizedLabel.equalsIgnoreCase("Multiple Choice")) {
                    builder.percentageMultipleChoice(value);
                    log.debug("Parsed percentageMultipleChoice: {}", value);
                } else if (normalizedLabel.equalsIgnoreCase("Tự luận") || normalizedLabel.equalsIgnoreCase("Essay")) {
                    builder.percentageEssay(value);
                    log.debug("Parsed percentageEssay: {}", value);
                }
            } catch (NumberFormatException e) {
                log.warn("Invalid percentage value '{}' for label '{}': {}", valueStr, label, e.getMessage());
            }
        }

        MatrixPercentage result = builder.build();
        log.info("Parsed MatrixPercentage: Reading={}, Writing={}, Recognition={}, Understanding={}", 
            result.getPercentageReading(), result.getPercentageWriting(),
            result.getPercentageRecognition(), result.getPercentageUnderstanding());
        return result;
    }

    private List<MatrixDetail> parseMatrixDetails(XSSFWorkbook workbook, Matrix matrix, Grade grade) {
        Sheet detailsSheet = null;
        for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
            if (workbook.getSheetName(i).toLowerCase().contains("chi tiết") || 
                workbook.getSheetName(i).toLowerCase().contains("details")) {
                detailsSheet = workbook.getSheetAt(i);
                break;
            }
        }

        if (detailsSheet == null) {
            return new ArrayList<>();
        }

        List<MatrixDetail> details = new ArrayList<>();
        int headerRow = findHeaderRow(detailsSheet);

        // Find default curriculum semester for grade
        CurriculumSemester curriculumSemester = curriculumSemesterRepository.findAll().stream()
                .filter(cs -> !cs.isDeleted() 
                        && cs.getCurriculum() != null 
                        && cs.getCurriculum().getGrade() != null 
                        && cs.getCurriculum().getGrade().getGradeId().equals(grade.getGradeId()))
                .findFirst()
                .orElse(null);

        for (int i = headerRow + 1; i <= detailsSheet.getLastRowNum(); i++) {
            Row row = detailsSheet.getRow(i);
            if (row == null) continue;

            // Extract data from row
            String topicNamesStr = getCellValueAsString(row.getCell(1)); // Topics column
            String levelName = getCellValueAsString(row.getCell(2)); // Level column
            String questionTypeStr = getCellValueAsString(row.getCell(3)); // Question type column
            String skillName = getCellValueAsString(row.getCell(4)); // Skill column
            String quantityStr = getCellValueAsString(row.getCell(5)); // Quantity column

            if (topicNamesStr == null || topicNamesStr.isBlank() || quantityStr == null || quantityStr.isBlank()) {
                continue; // Skip invalid rows
            }

            // Find or create Level
            Level level = null;
            if (levelName != null && !levelName.isBlank()) {
                level = entityMatcher.findOrCreateLevel(levelName);
            }

            // Find or create Skill
            Skill skill = null;
            if (skillName != null && !skillName.isBlank()) {
                skill = entityMatcher.findOrCreateSkill(skillName);
            }

            // Parse QuestionType - map Vietnamese text to enum
            QuestionTypeEnums questionType = parseQuestionType(questionTypeStr);

            // Parse quantity
            Integer quantity = null;
            try {
                quantity = Integer.parseInt(quantityStr.trim());
            } catch (NumberFormatException e) {
                log.warn("Invalid quantity: {}", quantityStr);
                continue;
            }

            // Parse topics (comma-separated)
            List<String> topicNames = List.of(topicNamesStr.split(","));
            List<Topic> topics = entityMatcher.findOrCreateTopics(topicNames, grade, curriculumSemester);

            // Create MatrixDetail
            MatrixDetail detail = MatrixDetail.builder()
                    .matrix(matrix)
                    .level(level)
                    .questionType(questionType)
                    .skill(skill)
                    .quantity(quantity)
                    .build();
            detail.setDeleted(false);
            detail.setActive(true);
            detail.setTopics(topics);

            details.add(detail);
        }

        return details;
    }

    private QuestionTypeEnums parseQuestionType(String questionTypeStr) {
        if (questionTypeStr == null || questionTypeStr.isBlank()) {
            return null;
        }
        String normalized = questionTypeStr.trim();
        if (normalized.equalsIgnoreCase("Trắc nghiệm") || normalized.equalsIgnoreCase("Multiple Choice")) {
            return QuestionTypeEnums.MULTIPLE_CHOICE;
        } else if (normalized.equalsIgnoreCase("Tự luận") || normalized.equalsIgnoreCase("Essay")) {
            return QuestionTypeEnums.ESSAY;
        } else {
            // Try enum value directly
            try {
                return QuestionTypeEnums.valueOf(normalized.toUpperCase().replace(" ", "_"));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid question type: {}", questionTypeStr);
                return null;
            }
        }
    }

    private int findHeaderRow(Sheet sheet) {
        for (int i = 0; i <= sheet.getLastRowNum() && i < 10; i++) {
            Row row = sheet.getRow(i);
            if (row == null) continue;

            String firstCell = getCellValueAsString(row.getCell(0));
            if (firstCell != null && (firstCell.contains("STT") || firstCell.contains("Số thứ tự"))) {
                return i;
            }
        }
        return 0; // Default to first row
    }
}

