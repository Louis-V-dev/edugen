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

            // Sheet 3: Percentages
            if (matrix.getPercentage() != null) {
                Sheet percentageSheet = workbook.createSheet("Tỷ lệ phần trăm");
                createPercentageSheet(percentageSheet, matrix, titleStyle, headerStyle, dataStyle);
            }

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

        // Skill percentages
        if (percentage.getPercentageReading() != null) {
            createInfoRow(sheet, rowNum++, "Đọc", percentage.getPercentageReading().toString() + "%", dataStyle);
        }
        if (percentage.getPercentageWriting() != null) {
            createInfoRow(sheet, rowNum++, "Viết", percentage.getPercentageWriting().toString() + "%", dataStyle);
        }

        rowNum++; // Skip a row

        // Level percentages
        if (percentage.getPercentageRecognition() != null) {
            createInfoRow(sheet, rowNum++, "Nhận biết", percentage.getPercentageRecognition().toString() + "%", dataStyle);
        }
        if (percentage.getPercentageUnderstanding() != null) {
            createInfoRow(sheet, rowNum++, "Thông hiểu", percentage.getPercentageUnderstanding().toString() + "%", dataStyle);
        }
        if (percentage.getPercentageApplication() != null) {
            createInfoRow(sheet, rowNum++, "Vận dụng", percentage.getPercentageApplication().toString() + "%", dataStyle);
        }
        if (percentage.getPercentageHighApplication() != null) {
            createInfoRow(sheet, rowNum++, "Vận dụng cao", percentage.getPercentageHighApplication().toString() + "%", dataStyle);
        }

        rowNum++; // Skip a row

        // Question type percentages
        if (percentage.getPercentageMultipleChoice() != null) {
            createInfoRow(sheet, rowNum++, "Trắc nghiệm", percentage.getPercentageMultipleChoice().toString() + "%", dataStyle);
        }
        if (percentage.getPercentageEssay() != null) {
            createInfoRow(sheet, rowNum++, "Tự luận", percentage.getPercentageEssay().toString() + "%", dataStyle);
        }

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

    // Overloaded method for percentage sheet
    private void createPercentageSheet(Sheet sheet, MatrixResponse matrix, CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        createPercentageSheet(sheet, matrix.getPercentage(), titleStyle, headerStyle, dataStyle);
    }
}

