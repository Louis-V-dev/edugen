package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.ExamImportRequest;
import fpt.edugen_be.dto.request.MatrixImportRequest;
import fpt.edugen_be.dto.response.ExamImportResponse;
import fpt.edugen_be.dto.response.ExamResponse;
import fpt.edugen_be.dto.response.MatrixImportResponse;
import fpt.edugen_be.dto.response.MatrixTableResponse;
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
import org.apache.poi.ss.util.CellRangeAddress;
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
import java.util.Map;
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

       MatrixTableResponse matrixTable = matrixService.getMatrixTable(matrixId);
       return excelGenerator.generateMatrixExcel(matrixTable);
   }

   // ========== Matrix Import Methods ==========

   @Override
   @Transactional
   public MatrixImportResponse importMatrixFromExcel(MultipartFile file, MatrixImportRequest request) {
       entityMatcher.resetCounter();

       try (XSSFWorkbook workbook = new XSSFWorkbook(file.getInputStream())) {
           // Find the correct sheets to read from
           // Use "Tổng quan" for table data, but also read from other sheets for metadata
           Sheet sheet = null; // Main sheet for table data (can be "Tổng quan" or "Chi tiết ma trận")
           Sheet infoSheet = null;
           Sheet detailsSheet = null;
           Sheet percentageSheet = null;
           Sheet overviewSheet = null;
           
           for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
               String sheetName = workbook.getSheetName(i).toLowerCase();
               if (sheetName.contains("tổng quan") || sheetName.contains("tong quan") || sheetName.contains("overview")) {
                   overviewSheet = workbook.getSheetAt(i);
               } else if (sheetName.contains("thông tin") || sheetName.contains("thong tin")) {
                   infoSheet = workbook.getSheetAt(i);
               } else if (sheetName.contains("chi tiết") || sheetName.contains("chi tiet")) {
                   detailsSheet = workbook.getSheetAt(i);
               } else if (sheetName.contains("tỷ lệ") || sheetName.contains("ty le") || sheetName.contains("percentage")) {
                   percentageSheet = workbook.getSheetAt(i);
               }
           }
           
           // Use "Tổng quan" sheet for table data if available (it has the table format)
           // Otherwise use "Chi tiết ma trận" sheet, or first available sheet
           if (overviewSheet != null) {
               sheet = overviewSheet; // Use overview sheet for table data
           } else if (detailsSheet != null) {
               sheet = detailsSheet;
           } else if (workbook.getNumberOfSheets() > 0) {
               sheet = workbook.getSheetAt(0);
           } else {
               throw new IllegalArgumentException("Excel file must contain at least one sheet");
           }

           // Find table start row (header row with "TT" or "Kĩ năng" or "STT")
           int tableStartRow = findTableStartRow(sheet);
           if (tableStartRow == -1) {
               throw new IllegalArgumentException("Could not find matrix table in Excel file");
           }

           // Parse matrix metadata from "Thông tin ma trận" sheet if available
           String matrixName = "Imported Matrix";
           Grade grade = null;
           AssessmentType assessmentType = AssessmentType.PERIOD;
           
           if (infoSheet != null) {
               // Try to extract from information sheet
               for (int i = 0; i <= infoSheet.getLastRowNum() && i < 10; i++) {
                   Row row = infoSheet.getRow(i);
                   if (row == null) continue;
                   
                   String label = getCellValueAsString(row.getCell(0));
                   String value = getCellValueAsString(row.getCell(1));
                   
                   if (label != null && value != null) {
                       if (label.contains("Tên ma trận") || label.contains("Ten ma tran")) {
                           matrixName = value.trim();
                       } else if (label.contains("Khối lớp") || label.contains("Khoi lop") || label.contains("Grade")) {
                           grade = entityMatcher.findOrCreateGrade(value.trim());
                       } else if (label.contains("Loại đánh giá") || label.contains("Loai danh gia") || label.contains("Assessment")) {
                           assessmentType = parseAssessmentType(value.trim());
                       }
                   }
               }
           }
           
           // Fallback: try to extract from current sheet if info sheet not found
           if (grade == null) {
               String gradeName = extractCellValue(sheet, 0, 1);
               if (gradeName != null && !gradeName.isBlank()) {
                   grade = entityMatcher.findOrCreateGrade(gradeName);
               }
           }

           if (grade == null) {
               throw new IllegalArgumentException("Grade is required for matrix import. Please ensure grade information is in the Excel file.");
           }

           // Parse table structure and extract levels
           List<LevelInfo> levels = parseLevelsFromTable(sheet, tableStartRow);

           // Parse total questions from summary row or use default
           Integer totalQuestions = parseTotalQuestionsFromTable(sheet, tableStartRow, levels);
           if (totalQuestions == null) {
               totalQuestions = 10; // Default
           }

           // Create Matrix
           Matrix matrix = Matrix.builder()
                   .grade(grade)
                   .name(matrixName)
                   .assessmentType(assessmentType)
                   .totalQuestions(totalQuestions)
                   .build();
           matrix.setDeleted(false);
           matrix.setActive(true);

           // Parse details from table
           List<MatrixDetail> details = parseMatrixDetailsFromTable(sheet, tableStartRow, matrix, grade, levels);
           matrix.setDetails(details);

           // Parse percentages from "Tỷ lệ phần trăm" sheet if available, otherwise from table
           MatrixPercentage percentage = null;
           if (percentageSheet != null) {
               percentage = parsePercentages(workbook);
           } else {
               // Fallback: parse from summary rows in details sheet
               percentage = parsePercentagesFromTable(sheet, tableStartRow, levels, details, totalQuestions);
           }
           
           // Auto-calculate percentageBasic and percentageAdvanced if percentage exists
           if (percentage != null) {
               autoCalculateGroupPercentages(percentage);
           }
           
           matrix.setPercentage(percentage);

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
               } else if (normalizedLabel.equalsIgnoreCase("Tổng điểm") || normalizedLabel.equalsIgnoreCase("Total Score")) {
                   // Parse totalScore as integer
                   builder.totalScore(value.intValue());
                   log.debug("Parsed totalScore: {}", value.intValue());
               }
               // Note: percentageBasic and percentageAdvanced are auto-calculated in MatrixServiceImpl
               // so we don't need to parse them here
           } catch (NumberFormatException e) {
               log.warn("Invalid percentage value '{}' for label '{}': {}", valueStr, label, e.getMessage());
           }
       }

       MatrixPercentage result = builder.build();
       log.info("Parsed MatrixPercentage: Reading={}, Writing={}, Recognition={}, Understanding={}, TotalScore={}",
           result.getPercentageReading(), result.getPercentageWriting(),
           result.getPercentageRecognition(), result.getPercentageUnderstanding(),
           result.getTotalScore());
       return result;
   }

   // Helper class for level information
   private static class LevelInfo {
       int levelId;
       String levelName;
       int tnCol; // Trắc nghiệm column
       int tlCol; // Tự luận column
   }

   /**
    * Find the table start row (header row with "TT", "STT", "Kĩ năng", or "Kỹ năng")
    */
   private int findTableStartRow(Sheet sheet) {
       for (int i = 0; i <= sheet.getLastRowNum() && i < 20; i++) {
           Row row = sheet.getRow(i);
           if (row == null) continue;

           String firstCell = getCellValueAsString(row.getCell(0));
           if (firstCell != null && (firstCell.contains("TT") || firstCell.contains("STT") 
                   || firstCell.contains("Kĩ năng") || firstCell.contains("Kỹ năng")
                   || firstCell.contains("Ki nang"))) {
               return i;
           }
       }
       return -1;
   }

   /**
    * Parse levels from table header (row 2 contains level names)
    */
   private List<LevelInfo> parseLevelsFromTable(Sheet sheet, int tableStartRow) {
       List<LevelInfo> levels = new ArrayList<>();

       // Row 2 (tableStartRow + 2) contains level headers
       Row levelRow = sheet.getRow(tableStartRow + 1);
       if (levelRow == null) return levels;

       // Row 3 (tableStartRow + 2) contains question type headers
       Row questionTypeRow = sheet.getRow(tableStartRow + 2);
       if (questionTypeRow == null) return levels;

       // Start from column 3 (index 3) - after TT, Kĩ năng, Nội dung columns
       int currentCol = 3;

       while (currentCol < 100) { // Safety limit
           Cell levelCell = levelRow.getCell(currentCol);
           if (levelCell == null) break;

           String levelName = getCellValueAsString(levelCell);
           if (levelName == null || levelName.isBlank()) break;

           // Check if this is merged (spans 2 columns for TN and TL)
           boolean isMerged = false;
           for (CellRangeAddress mergedRegion : sheet.getMergedRegions()) {
               if (mergedRegion.getFirstRow() == tableStartRow + 1 &&
                   mergedRegion.getFirstColumn() == currentCol) {
                   isMerged = true;
                   break;
               }
           }

           if (isMerged) {
               LevelInfo levelInfo = new LevelInfo();
               levelInfo.levelName = levelName.trim();
               levelInfo.tnCol = currentCol; // TN is first column
               levelInfo.tlCol = currentCol + 1; // TL is second column
               levels.add(levelInfo);
               currentCol += 2; // Move to next level
           } else {
               // Not merged, might be end of levels
               break;
           }
       }

       // Find or create Level entities
       for (LevelInfo levelInfo : levels) {
           Level level = entityMatcher.findOrCreateLevel(levelInfo.levelName);
           levelInfo.levelId = level.getId().intValue();
       }

       return levels;
   }

   /**
    * Parse total questions from summary row
    */
   private Integer parseTotalQuestionsFromTable(Sheet sheet, int tableStartRow, List<LevelInfo> levels) {
       // Find "Tỉ lệ %" row
       for (int i = tableStartRow + 3; i <= sheet.getLastRowNum(); i++) {
           Row row = sheet.getRow(i);
           if (row == null) continue;

           String firstCell = getCellValueAsString(row.getCell(0));
           if (firstCell != null && firstCell.contains("Tỉ lệ %")) {
               // Get total from last column (Tổng % điểm column)
               int totalCol = 3 + (levels.size() * 2);
               String totalStr = getCellValueAsString(row.getCell(totalCol));
               if (totalStr != null && !totalStr.isBlank()) {
                   // Extract number before newline or %
                   totalStr = totalStr.split("\n")[0].replace("%", "").trim();
                   try {
                       return Integer.parseInt(totalStr);
                   } catch (NumberFormatException e) {
                       log.warn("Could not parse total questions: {}", totalStr);
                   }
               }
           }
       }
       return null;
   }

   /**
    * Check if a row is a summary row
    */
   private boolean isSummaryRow(Row row) {
       if (row == null) return false;
       String firstCell = getCellValueAsString(row.getCell(0));
       return firstCell != null && (firstCell.contains("Tỉ lệ %") || firstCell.contains("Tổng"));
   }

   /**
    * Parse quantity from cell (handle asterisks and formatting)
    */
   private Integer parseQuantityFromCell(Cell cell) {
       if (cell == null) return 0;

       String value = getCellValueAsString(cell);
       if (value == null || value.isBlank()) return 0;

       // Remove asterisks and whitespace
       value = value.replace("*", "").trim();

       try {
           // Try to parse as integer
           return Integer.parseInt(value);
       } catch (NumberFormatException e) {
           // Try to parse as double and convert
           try {
               return (int) Double.parseDouble(value);
           } catch (NumberFormatException e2) {
               log.warn("Could not parse quantity from cell: {}", value);
               return 0;
           }
       }
   }

   /**
    * Parse matrix details from table format
    */
   private List<MatrixDetail> parseMatrixDetailsFromTable(Sheet sheet, int tableStartRow,
           Matrix matrix, Grade grade, List<LevelInfo> levels) {
       List<MatrixDetail> details = new ArrayList<>();

       // Find default curriculum semester for grade
       CurriculumSemester curriculumSemester = curriculumSemesterRepository.findAll().stream()
               .filter(cs -> !cs.isDeleted()
                       && cs.getCurriculum() != null
                       && cs.getCurriculum().getGrade() != null
                       && cs.getCurriculum().getGrade().getGradeId().equals(grade.getGradeId()))
               .findFirst()
               .orElse(null);

       // Data rows start from row 3 (tableStartRow + 3)
       int dataStartRow = tableStartRow + 3;
       Long currentSkillId = null;

       for (int i = dataStartRow; i <= sheet.getLastRowNum(); i++) {
           Row row = sheet.getRow(i);
           if (row == null) continue;

           // Skip summary rows
           if (isSummaryRow(row)) {
               break;
           }

           // Check for merged cells to detect skill grouping
           Cell skillCell = row.getCell(1); // Kĩ năng column
           String skillName = getCellValueAsString(skillCell);

           if (skillName != null && !skillName.isBlank()) {
               // New skill group
               Skill skill = entityMatcher.findOrCreateSkill(skillName);
               currentSkillId = skill.getId();
           }

           if (currentSkillId == null) continue; // Skip if no skill found

           // Get content (topics) from column 2
           String contentStr = getCellValueAsString(row.getCell(2));
           if (contentStr == null || contentStr.isBlank()) continue;

           // Parse topics (may be comma-separated or newline-separated)
           List<String> topicNames = new ArrayList<>();
           if (contentStr.contains("\n")) {
               String[] lines = contentStr.split("\n");
               for (String line : lines) {
                   line = line.trim();
                   if (!line.isBlank()) {
                       topicNames.add(line);
                   }
               }
           } else if (contentStr.contains(",")) {
               String[] parts = contentStr.split(",");
               for (String part : parts) {
                   part = part.trim();
                   if (!part.isBlank()) {
                       topicNames.add(part);
                   }
               }
           } else {
               topicNames.add(contentStr.trim());
           }

           if (topicNames.isEmpty()) continue;

           // Find or create topics
           List<Topic> topics = entityMatcher.findOrCreateTopics(topicNames, grade, curriculumSemester);

           // Parse quantities from level/question type cells
           for (LevelInfo levelInfo : levels) {
               // Parse TN (Trắc nghiệm) cell
               Cell tnCell = row.getCell(levelInfo.tnCol);
               Integer tnQuantity = parseQuantityFromCell(tnCell);

               if (tnQuantity != null && tnQuantity > 0) {
                   MatrixDetail detail = MatrixDetail.builder()
                           .matrix(matrix)
                           .level(levelRepository.findById((long) levelInfo.levelId)
                                   .orElseThrow(() -> new ResourceNotFoundException("Level not found")))
                           .questionType(QuestionTypeEnums.MULTIPLE_CHOICE)
                           .skill(skillRepository.findById(currentSkillId)
                                   .orElseThrow(() -> new ResourceNotFoundException("Skill not found")))
                           .quantity(tnQuantity)
                           .build();
                   detail.setDeleted(false);
                   detail.setActive(true);
                   detail.setTopics(topics);
                   details.add(detail);
               }

               // Parse TL (Tự luận) cell
               Cell tlCell = row.getCell(levelInfo.tlCol);
               Integer tlQuantity = parseQuantityFromCell(tlCell);

               if (tlQuantity != null && tlQuantity > 0) {
                   MatrixDetail detail = MatrixDetail.builder()
                           .matrix(matrix)
                           .level(levelRepository.findById((long) levelInfo.levelId)
                                   .orElseThrow(() -> new ResourceNotFoundException("Level not found")))
                           .questionType(QuestionTypeEnums.ESSAY)
                           .skill(skillRepository.findById(currentSkillId)
                                   .orElseThrow(() -> new ResourceNotFoundException("Skill not found")))
                           .quantity(tlQuantity)
                           .build();
                   detail.setDeleted(false);
                   detail.setActive(true);
                   detail.setTopics(topics);
                   details.add(detail);
               }
           }
       }

       return details;
   }

   /**
    * Parse percentages from summary rows in table
    */
   private MatrixPercentage parsePercentagesFromTable(Sheet sheet, int tableStartRow,
           List<LevelInfo> levels, List<MatrixDetail> details, Integer totalQuestions) {
       MatrixPercentage.MatrixPercentageBuilder builder = MatrixPercentage.builder();

       // Find "Tỉ lệ %" row
       Row summaryRow = null;
       int summaryRowIndex = -1;
       for (int i = tableStartRow + 3; i <= sheet.getLastRowNum(); i++) {
           Row row = sheet.getRow(i);
           if (row == null) continue;

           String firstCell = getCellValueAsString(row.getCell(0));
           if (firstCell != null && firstCell.contains("Tỉ lệ %")) {
               summaryRow = row;
               summaryRowIndex = i;
               break;
           }
       }

       if (summaryRow == null) {
           // Calculate from details if summary row not found
           return calculatePercentagesFromDetails(details, totalQuestions);
       }

       // Parse percentages from "Tỉ lệ %" row
       // Calculate question type percentages from cells
       int totalMC = 0;
       int totalEssay = 0;

       for (LevelInfo levelInfo : levels) {
           // TN cell
           Cell tnCell = summaryRow.getCell(levelInfo.tnCol);
           String tnValue = getCellValueAsString(tnCell);
           if (tnValue != null && !tnValue.isBlank()) {
               // Extract percentage (after newline)
               String[] parts = tnValue.split("\n");
               if (parts.length > 1) {
                   String percentStr = parts[1].replace("%", "").trim();
                   try {
                       double percent = Double.parseDouble(percentStr);
                       // Calculate quantity from percentage
                       if (totalQuestions != null && totalQuestions > 0) {
                           totalMC += (int) Math.round((percent / 100.0) * totalQuestions);
                       }
                   } catch (NumberFormatException e) {
                       // Try to extract quantity from first part
                       try {
                           totalMC += Integer.parseInt(parts[0].trim());
                       } catch (NumberFormatException e2) {
                           log.warn("Could not parse TN value: {}", tnValue);
                       }
                   }
               } else {
                   // Try to parse as quantity
                   try {
                       totalMC += Integer.parseInt(tnValue.replace("%", "").trim());
                   } catch (NumberFormatException e) {
                       log.warn("Could not parse TN value: {}", tnValue);
                   }
               }
           }

           // TL cell
           Cell tlCell = summaryRow.getCell(levelInfo.tlCol);
           String tlValue = getCellValueAsString(tlCell);
           if (tlValue != null && !tlValue.isBlank()) {
               String[] parts = tlValue.split("\n");
               if (parts.length > 1) {
                   String percentStr = parts[1].replace("%", "").trim();
                   try {
                       double percent = Double.parseDouble(percentStr);
                       if (totalQuestions != null && totalQuestions > 0) {
                           totalEssay += (int) Math.round((percent / 100.0) * totalQuestions);
                       }
                   } catch (NumberFormatException e) {
                       try {
                           totalEssay += Integer.parseInt(parts[0].trim());
                       } catch (NumberFormatException e2) {
                           log.warn("Could not parse TL value: {}", tlValue);
                       }
                   }
               } else {
                   try {
                       totalEssay += Integer.parseInt(tlValue.replace("%", "").trim());
                   } catch (NumberFormatException e) {
                       log.warn("Could not parse TL value: {}", tlValue);
                   }
               }
           }
       }

       // Set totalScore from totalQuestions (default to totalQuestions if not specified)
       if (totalQuestions != null && totalQuestions > 0) {
           builder.totalScore(totalQuestions);
       }
       // Note: percentageMultipleChoice and percentageEssay were removed from MatrixPercentage
       // They are now calculated from MatrixDetail data if needed

       // Find "Tổng" row for level percentages
       Row totalRow = null;
       if (summaryRowIndex >= 0) {
           totalRow = sheet.getRow(summaryRowIndex + 1);
       }

       if (totalRow != null) {
           String firstCell = getCellValueAsString(totalRow.getCell(0));
           if (firstCell != null && firstCell.contains("Tổng")) {
               // Parse level percentages from merged cells
               int currentCol = 3;
               for (LevelInfo levelInfo : levels) {
                   Cell levelCell = totalRow.getCell(currentCol);
                   String levelPercentStr = getCellValueAsString(levelCell);
                   if (levelPercentStr != null && !levelPercentStr.isBlank()) {
                       levelPercentStr = levelPercentStr.replace("%", "").trim();
                       try {
                           double percent = Double.parseDouble(levelPercentStr);
                           // Map to level based on level name
                           String levelName = levelInfo.levelName.toLowerCase();
                           if (levelName.contains("nhận biết") || levelName.contains("nhan biet")) {
                               builder.percentageRecognition(percent);
                           } else if (levelName.contains("thông hiểu") || levelName.contains("thong hieu")) {
                               builder.percentageUnderstanding(percent);
                           } else if (levelName.contains("vận dụng") && !levelName.contains("cao")) {
                               builder.percentageApplication(percent);
                           } else if (levelName.contains("vận dụng cao") || levelName.contains("van dung cao")) {
                               builder.percentageHighApplication(percent);
                           }
                       } catch (NumberFormatException e) {
                           log.warn("Could not parse level percentage: {}", levelPercentStr);
                       }
                   }
                   currentCol += 2; // Move to next level
               }
           }
       }

       // Calculate skill percentages from details
       Map<Long, Integer> skillTotals = new java.util.HashMap<>();
       for (MatrixDetail detail : details) {
           if (detail.getSkill() != null) {
               Long skillId = detail.getSkill().getId();
               skillTotals.put(skillId, skillTotals.getOrDefault(skillId, 0) + detail.getQuantity());
           }
       }

       for (Map.Entry<Long, Integer> entry : skillTotals.entrySet()) {
           Skill skill = skillRepository.findById(entry.getKey())
                   .orElse(null);
           if (skill != null && totalQuestions != null && totalQuestions > 0) {
               double percent = (entry.getValue() * 100.0) / totalQuestions;
               String skillName = skill.getName().toLowerCase();
               if (skillName.contains("đọc") || skillName.contains("doc") || skillName.contains("reading")) {
                   builder.percentageReading(percent);
               } else if (skillName.contains("viết") || skillName.contains("viet") || skillName.contains("writing")) {
                   builder.percentageWriting(percent);
               }
           }
       }

       return builder.build();
   }

   /**
    * Calculate percentages from details if summary rows not available
    */
   private MatrixPercentage calculatePercentagesFromDetails(List<MatrixDetail> details, Integer totalQuestions) {
       if (totalQuestions == null || totalQuestions == 0) {
           return MatrixPercentage.builder().build();
       }

       MatrixPercentage.MatrixPercentageBuilder builder = MatrixPercentage.builder();

       int totalMC = 0;
       int totalEssay = 0;
       Map<Long, Integer> skillTotals = new java.util.HashMap<>();
       Map<Long, Integer> levelTotals = new java.util.HashMap<>();

       for (MatrixDetail detail : details) {
           if (detail.getQuestionType() == QuestionTypeEnums.MULTIPLE_CHOICE) {
               totalMC += detail.getQuantity();
           } else if (detail.getQuestionType() == QuestionTypeEnums.ESSAY) {
               totalEssay += detail.getQuantity();
           }

           if (detail.getSkill() != null) {
               Long skillId = detail.getSkill().getId();
               skillTotals.put(skillId, skillTotals.getOrDefault(skillId, 0) + detail.getQuantity());
           }

           if (detail.getLevel() != null) {
               Long levelId = detail.getLevel().getId();
               levelTotals.put(levelId, levelTotals.getOrDefault(levelId, 0) + detail.getQuantity());
           }
       }

       // Set totalScore from totalQuestions (default to totalQuestions if not specified)
       builder.totalScore(totalQuestions);
       // Note: percentageMultipleChoice and percentageEssay were removed from MatrixPercentage
       // They are now calculated from MatrixDetail data if needed

       // Calculate skill percentages
       for (Map.Entry<Long, Integer> entry : skillTotals.entrySet()) {
           Skill skill = skillRepository.findById(entry.getKey()).orElse(null);
           if (skill != null) {
               double percent = (entry.getValue() * 100.0) / totalQuestions;
               String skillName = skill.getName().toLowerCase();
               if (skillName.contains("đọc") || skillName.contains("doc") || skillName.contains("reading")) {
                   builder.percentageReading(percent);
               } else if (skillName.contains("viết") || skillName.contains("viet") || skillName.contains("writing")) {
                   builder.percentageWriting(percent);
               }
           }
       }

       // Calculate level percentages
       for (Map.Entry<Long, Integer> entry : levelTotals.entrySet()) {
           Level level = levelRepository.findById(entry.getKey()).orElse(null);
           if (level != null) {
               double percent = (entry.getValue() * 100.0) / totalQuestions;
               String levelName = level.getName().toLowerCase();
               if (levelName.contains("nhận biết") || levelName.contains("nhan biet")) {
                   builder.percentageRecognition(percent);
               } else if (levelName.contains("thông hiểu") || levelName.contains("thong hieu")) {
                   builder.percentageUnderstanding(percent);
               } else if (levelName.contains("vận dụng") && !levelName.contains("cao")) {
                   builder.percentageApplication(percent);
               } else if (levelName.contains("vận dụng cao") || levelName.contains("van dung cao")) {
                   builder.percentageHighApplication(percent);
               }
           }
       }

       return builder.build();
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

   /**
    * Auto-calculate percentageBasic and percentageAdvanced from level percentages
    * This matches the logic in MatrixServiceImpl.autoCalculateGroupPercentages()
    */
   private void autoCalculateGroupPercentages(MatrixPercentage percentage) {
       if (percentage == null) {
           return;
       }

       // Calculate % Cơ bản = Nhận biết + Thông hiểu
       double calculatedBasic = (percentage.getPercentageRecognition() != null ? percentage.getPercentageRecognition() : 0.0) +
               (percentage.getPercentageUnderstanding() != null ? percentage.getPercentageUnderstanding() : 0.0);
       percentage.setPercentageBasic(calculatedBasic);

       // Calculate % Nâng cao = Vận dụng + Vận dụng cao
       double calculatedAdvanced = (percentage.getPercentageApplication() != null ? percentage.getPercentageApplication() : 0.0) +
               (percentage.getPercentageHighApplication() != null ? percentage.getPercentageHighApplication() : 0.0);
       percentage.setPercentageAdvanced(calculatedAdvanced);

       log.debug("Auto-calculated group percentages: Basic={}%, Advanced={}%", calculatedBasic, calculatedAdvanced);
   }
}

