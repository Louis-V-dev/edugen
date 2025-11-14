package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.dto.request.MatrixImportRequest;
import fpt.edugen_be.dto.response.MatrixImportResponse;
import fpt.edugen_be.entity.*;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.repository.*;
import fpt.edugen_be.service.MatrixImportService;
import fpt.edugen_be.service.MatrixService;
import fpt.edugen_be.util.EntityMatcher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class MatrixImportServiceImpl implements MatrixImportService {

    private final MatrixRepository matrixRepository;
    private final MatrixService matrixService;
    private final GradeRepository gradeRepository;
    private final LevelRepository levelRepository;
    private final SkillRepository skillRepository;
    private final TopicRepository topicRepository;
    private final CurriculumSemesterRepository curriculumSemesterRepository;
    private final EntityMatcher entityMatcher;

    @Override
    public MatrixImportResponse importFromExcel(MultipartFile file, MatrixImportRequest request) {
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
            AssessmentType assessmentType = null;
            if (assessmentTypeStr != null && !assessmentTypeStr.isBlank()) {
                String normalized = assessmentTypeStr.trim();
                // Map Vietnamese display names to enum values
                if (normalized.equalsIgnoreCase("Kiểm tra miệng")) {
                    assessmentType = AssessmentType.ORAL;
                } else if (normalized.equalsIgnoreCase("Kiểm tra 15 phút")) {
                    assessmentType = AssessmentType.FIFTEEN_MINUTE;
                } else if (normalized.equalsIgnoreCase("Kiểm tra 1 tiết") || normalized.equalsIgnoreCase("Kiểm tra định kỳ")) {
                    assessmentType = AssessmentType.PERIOD;
                } else if (normalized.equalsIgnoreCase("Kiểm tra giữa kỳ")) {
                    assessmentType = AssessmentType.MIDTERM;
                } else if (normalized.equalsIgnoreCase("Kiểm tra cuối kỳ")) {
                    assessmentType = AssessmentType.FINAL;
                } else if (normalized.equalsIgnoreCase("Đánh giá thường xuyên")) {
                    assessmentType = AssessmentType.FORMATIVE;
                } else if (normalized.equalsIgnoreCase("Đánh giá định kỳ")) {
                    assessmentType = AssessmentType.SUMMATIVE;
                } else {
                    // Try enum name or shorthand
                    try {
                        assessmentType = AssessmentType.fromString(normalized);
                    } catch (IllegalArgumentException e) {
                        log.warn("Invalid assessment type: {}, using default", assessmentTypeStr);
                    }
                }
            }
            if (assessmentType == null) {
                assessmentType = AssessmentType.PERIOD; // Default
            }

            // Parse total questions
            Integer totalQuestions = null;
            if (totalQuestionsStr != null && !totalQuestionsStr.isBlank()) {
                try {
                    totalQuestions = Integer.parseInt(totalQuestionsStr.trim());
                } catch (NumberFormatException e) {
                    log.warn("Invalid total questions: {}", totalQuestionsStr);
                }
            }
            if (totalQuestions == null) {
                totalQuestions = 10; // Default
            }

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

                // Match labels (case-insensitive, partial match)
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
            QuestionTypeEnums questionType = null;
            if (questionTypeStr != null && !questionTypeStr.isBlank()) {
                String normalized = questionTypeStr.trim();
                if (normalized.equalsIgnoreCase("Trắc nghiệm") || normalized.equalsIgnoreCase("Multiple Choice")) {
                    questionType = QuestionTypeEnums.MULTIPLE_CHOICE;
                } else if (normalized.equalsIgnoreCase("Tự luận") || normalized.equalsIgnoreCase("Essay")) {
                    questionType = QuestionTypeEnums.ESSAY;
                } else {
                    // Try enum value directly
                    try {
                        questionType = QuestionTypeEnums.valueOf(normalized.toUpperCase().replace(" ", "_"));
                    } catch (IllegalArgumentException e) {
                        log.warn("Invalid question type: {}", questionTypeStr);
                    }
                }
            }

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

