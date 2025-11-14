package fpt.edugen_be.util;

import fpt.edugen_be.dto.response.MatrixDetailResponse;
import fpt.edugen_be.dto.response.MatrixPercentageResponse;
import fpt.edugen_be.dto.response.MatrixResponse;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Component
@Slf4j
public class ExcelGenerator {

    /**
     * Generate Excel file for matrix export
     */
    public Resource generateMatrixExcel(MatrixResponse matrix) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Create styles
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle titleStyle = createTitleStyle(workbook);
            CellStyle dataStyle = createDataStyle(workbook);

            // Sheet 1: Matrix Information
            Sheet infoSheet = workbook.createSheet("Thông tin ma trận");
            createMatrixInfoSheet(infoSheet, matrix, titleStyle, headerStyle, dataStyle);

            // Sheet 2: Matrix Details
            Sheet detailsSheet = workbook.createSheet("Chi tiết ma trận");
            createMatrixDetailsSheet(detailsSheet, matrix, titleStyle, headerStyle, dataStyle);

            // Sheet 3: Percentages (always create, even if percentage is null)
            Sheet percentageSheet = workbook.createSheet("Tỷ lệ phần trăm");
            // Always use createPercentageSheet - it handles null values by showing "0%"
            // If percentage object is null, create a new empty one
            MatrixPercentageResponse percentage = matrix.getPercentage();
            if (percentage == null) {
                // Create empty percentage response if null
                percentage = MatrixPercentageResponse.builder().build();
            }
            createPercentageSheet(percentageSheet, percentage, titleStyle, headerStyle, dataStyle);

            workbook.write(out);
            return new ByteArrayResource(out.toByteArray());

        } catch (IOException e) {
            log.error("Error generating matrix Excel", e);
            throw new RuntimeException("Failed to generate matrix Excel file", e);
        }
    }

    private void createMatrixInfoSheet(Sheet sheet, MatrixResponse matrix, CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("THÔNG TIN MA TRẬN ĐỀ");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 3));

        rowNum++; // Skip a row

        // Matrix information
        createInfoRow(sheet, rowNum++, "Tên ma trận:", matrix.getName(), dataStyle);
        createInfoRow(sheet, rowNum++, "Khối:", matrix.getGradeName() != null ? matrix.getGradeName() : "", dataStyle);
        createInfoRow(sheet, rowNum++, "Loại đánh giá:", matrix.getAssessmentTypeLabel() != null ? matrix.getAssessmentTypeLabel() : "", dataStyle);
        createInfoRow(sheet, rowNum++, "Tổng số câu hỏi:", matrix.getTotalQuestions() != null ? matrix.getTotalQuestions().toString() : "0", dataStyle);

        // Auto-size columns
        for (int i = 0; i < 4; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createMatrixDetailsSheet(Sheet sheet, MatrixResponse matrix, CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("CHI TIẾT MA TRẬN");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 7));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        String[] headers = {"STT", "Chủ đề", "Mức độ", "Loại câu hỏi", "Kỹ năng", "Số lượng", "Ghi chú", "Loại đánh giá"};
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
            cell.setCellStyle(headerStyle);
        }

        // Data rows
        int stt = 1;
        if (matrix.getDetails() != null) {
            for (MatrixDetailResponse detail : matrix.getDetails()) {
                Row dataRow = sheet.createRow(rowNum++);
                
                // STT
                createCell(dataRow, 0, String.valueOf(stt++), dataStyle);
                
                // Topics (comma-separated)
                String topics = "";
                if (detail.getTopics() != null && !detail.getTopics().isEmpty()) {
                    topics = detail.getTopics().stream()
                            .map(MatrixDetailResponse.TopicInfo::getTopicName)
                            .reduce((a, b) -> a + ", " + b)
                            .orElse("");
                }
                createCell(dataRow, 1, topics, dataStyle);
                
                // Level
                createCell(dataRow, 2, detail.getLevelName() != null ? detail.getLevelName() : "", dataStyle);
                
                // Question Type
                createCell(dataRow, 3, detail.getQuestionTypeName() != null ? detail.getQuestionTypeName() : "", dataStyle);
                
                // Skill
                createCell(dataRow, 4, detail.getSkillName() != null ? detail.getSkillName() : "", dataStyle);
                
                // Quantity
                createCell(dataRow, 5, detail.getQuantity() != null ? detail.getQuantity().toString() : "0", dataStyle);
                
                // Note (if available in detail)
                createCell(dataRow, 6, "", dataStyle);
                
                // Assessment Type (if overridden)
                createCell(dataRow, 7, "", dataStyle);
            }
        }

        // Auto-size columns
        for (int i = 0; i < 8; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createPercentageSheet(Sheet sheet, MatrixPercentageResponse percentage, CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        log.info("Creating percentage sheet - Reading: {}, Writing: {}, Recognition: {}, Understanding: {}", 
            percentage.getPercentageReading(), 
            percentage.getPercentageWriting(),
            percentage.getPercentageRecognition(),
            percentage.getPercentageUnderstanding());
        
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("TỶ LỆ PHẦN TRĂM");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 1));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        createCell(headerRow, 0, "Loại", headerStyle);
        createCell(headerRow, 1, "Tỷ lệ (%)", headerStyle);

        // Skill percentages - always show all rows, use "0%" if null
        String readingValue = (percentage.getPercentageReading() != null) 
            ? percentage.getPercentageReading().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Đọc", readingValue, dataStyle);
        
        String writingValue = (percentage.getPercentageWriting() != null) 
            ? percentage.getPercentageWriting().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Viết", writingValue, dataStyle);

        rowNum++; // Skip a row

        // Level percentages - always show all rows, use "0%" if null
        String recognitionValue = (percentage.getPercentageRecognition() != null) 
            ? percentage.getPercentageRecognition().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Nhận biết", recognitionValue, dataStyle);
        
        String understandingValue = (percentage.getPercentageUnderstanding() != null) 
            ? percentage.getPercentageUnderstanding().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Thông hiểu", understandingValue, dataStyle);
        
        String applicationValue = (percentage.getPercentageApplication() != null) 
            ? percentage.getPercentageApplication().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Vận dụng", applicationValue, dataStyle);
        
        String highApplicationValue = (percentage.getPercentageHighApplication() != null) 
            ? percentage.getPercentageHighApplication().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Vận dụng cao", highApplicationValue, dataStyle);

        rowNum++; // Skip a row

        // Question type percentages - always show all rows, use "0%" if null
        String multipleChoiceValue = (percentage.getPercentageMultipleChoice() != null) 
            ? percentage.getPercentageMultipleChoice().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Trắc nghiệm", multipleChoiceValue, dataStyle);
        
        String essayValue = (percentage.getPercentageEssay() != null) 
            ? percentage.getPercentageEssay().toString() + "%" 
            : "0%";
        createInfoRow(sheet, rowNum++, "Tự luận", essayValue, dataStyle);

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createInfoRow(Sheet sheet, int rowNum, String label, String value, CellStyle style) {
        Row row = sheet.createRow(rowNum);
        createCell(row, 0, label, style);
        createCell(row, 1, value, style);
    }

    private void createCell(Row row, int col, String value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value != null ? value : "");
        if (style != null) {
            cell.setCellStyle(style);
        }
    }

    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        return style;
    }

    private CellStyle createTitleStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 14);
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        return style;
    }

    private CellStyle createDataStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        return style;
    }

    /**
     * Create empty percentage sheet with headers only
     */
    private void createEmptyPercentageSheet(Sheet sheet, CellStyle titleStyle, CellStyle headerStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("TỶ LỆ PHẦN TRĂM");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 1));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        createCell(headerRow, 0, "Loại", headerStyle);
        createCell(headerRow, 1, "Tỷ lệ (%)", headerStyle);

        // Add empty rows for each category
        createInfoRow(sheet, rowNum++, "Đọc", "", null);
        createInfoRow(sheet, rowNum++, "Viết", "", null);
        rowNum++; // Skip a row
        createInfoRow(sheet, rowNum++, "Nhận biết", "", null);
        createInfoRow(sheet, rowNum++, "Thông hiểu", "", null);
        createInfoRow(sheet, rowNum++, "Vận dụng", "", null);
        createInfoRow(sheet, rowNum++, "Vận dụng cao", "", null);
        rowNum++; // Skip a row
        createInfoRow(sheet, rowNum++, "Trắc nghiệm", "", null);
        createInfoRow(sheet, rowNum++, "Tự luận", "", null);

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }
    }
}

