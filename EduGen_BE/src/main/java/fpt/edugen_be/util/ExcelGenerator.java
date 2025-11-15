package fpt.edugen_be.util;

import fpt.edugen_be.dto.response.MatrixPercentageResponse;
import fpt.edugen_be.dto.response.MatrixTableResponse;
import fpt.edugen_be.dto.response.dashboard.RevenueReportResponse;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@Slf4j
public class ExcelGenerator {

    /**
     * Generate Excel file for matrix export with 4 sheets: Overview (table), Information, Details, and Percentages
     */
    public Resource generateMatrixExcel(MatrixTableResponse matrixTable) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Create styles
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle titleStyle = createTitleStyle(workbook);
            CellStyle dataStyle = createDataStyle(workbook);
            CellStyle skillHeaderStyle = createSkillHeaderStyle(workbook);
            CellStyle summaryStyle = createSummaryStyle(workbook);
            CellStyle totalStyle = createTotalStyle(workbook);

            // Sheet 1: Overview (Tổng quan) - Matrix table format
            Sheet overviewSheet = workbook.createSheet("Tổng quan");
            createMatrixTableSheet(overviewSheet, matrixTable, titleStyle, headerStyle, dataStyle, 
                    skillHeaderStyle, summaryStyle, totalStyle);

            // Sheet 2: Matrix Information
            Sheet infoSheet = workbook.createSheet("Thông tin ma trận");
            createMatrixInfoSheet(infoSheet, matrixTable, titleStyle, headerStyle, dataStyle);

            // Sheet 3: Matrix Details
            Sheet detailsSheet = workbook.createSheet("Chi tiết ma trận");
            createMatrixDetailsSheet(detailsSheet, matrixTable, titleStyle, headerStyle, dataStyle);

            // Sheet 4: Percentages
            Sheet percentageSheet = workbook.createSheet("Tỷ lệ phần trăm");
            MatrixPercentageResponse percentage = matrixTable.getPercentage();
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

    /**
     * Create matrix table sheet matching the image format
     */
    private void createMatrixTableSheet(Sheet sheet, MatrixTableResponse matrixTable, 
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle,
            CellStyle skillHeaderStyle, CellStyle summaryStyle, CellStyle totalStyle) {
        int rowNum = 0;
        
        List<MatrixTableResponse.LevelColumn> levels = matrixTable.getLevels();
        List<MatrixTableResponse.MatrixRow> rows = matrixTable.getRows();
        MatrixTableResponse.MatrixSummaryRow summary = matrixTable.getSummary();
        
        // Calculate column positions
        int colTT = 0; // TT column
        int colSkill = 1; // Kĩ năng column
        int colContent = 2; // Nội dung/đơn vị kĩ năng column
        int colFirstLevel = 3; // First level column starts here
        int colTotalPercent = colFirstLevel + (levels.size() * 2); // Tổng % điểm column (each level has 2 sub-columns: TN and TL)
        
        // Row 1: Main header row
        Row headerRow1 = sheet.createRow(rowNum++);
        createCell(headerRow1, colTT, "TT", headerStyle);
        createCell(headerRow1, colSkill, "Kĩ năng", headerStyle);
        createCell(headerRow1, colContent, "Nội dung/đơn vị kĩ năng", headerStyle);
        
        // Merge "Mức độ nhận thức" header across all level columns
        if (!levels.isEmpty()) {
            Cell levelHeaderCell = headerRow1.createCell(colFirstLevel);
            levelHeaderCell.setCellValue("Mức độ nhận thức");
            levelHeaderCell.setCellStyle(headerStyle);
            sheet.addMergedRegion(new CellRangeAddress(rowNum - 1, rowNum - 1, colFirstLevel, colTotalPercent - 1));
        }
        
        createCell(headerRow1, colTotalPercent, "Tổng % điểm", headerStyle);
        
        // Row 2: Level headers
        Row headerRow2 = sheet.createRow(rowNum++);
        createCell(headerRow2, colTT, "", headerStyle);
        createCell(headerRow2, colSkill, "", headerStyle);
        createCell(headerRow2, colContent, "", headerStyle);
        
        // Create level headers with column spans
        int currentCol = colFirstLevel;
        for (MatrixTableResponse.LevelColumn level : levels) {
            Cell levelCell = headerRow2.createCell(currentCol);
            levelCell.setCellValue(level.getLevelName());
            levelCell.setCellStyle(headerStyle);
            // Merge 2 columns for each level (TN and TL)
            sheet.addMergedRegion(new CellRangeAddress(rowNum - 1, rowNum - 1, currentCol, currentCol + 1));
            currentCol += 2;
        }
        
        createCell(headerRow2, colTotalPercent, "", headerStyle);
        
        // Row 3: Question type sub-headers
        Row headerRow3 = sheet.createRow(rowNum++);
        createCell(headerRow3, colTT, "", headerStyle);
        createCell(headerRow3, colSkill, "", headerStyle);
        createCell(headerRow3, colContent, "", headerStyle);
        
        // Create question type sub-headers (TN and TL) for each level
        currentCol = colFirstLevel;
        for (int i = 0; i < levels.size(); i++) {
            createCell(headerRow3, currentCol, "Trắc nghiệm", headerStyle);
            createCell(headerRow3, currentCol + 1, "Tự luận", headerStyle);
            currentCol += 2;
        }
        
        createCell(headerRow3, colTotalPercent, "", headerStyle);
        
        // Data rows grouped by skill
        Map<Long, List<MatrixTableResponse.MatrixRow>> rowsBySkill = rows.stream()
                .collect(Collectors.groupingBy(MatrixTableResponse.MatrixRow::getSkillId));
        
        for (Map.Entry<Long, List<MatrixTableResponse.MatrixRow>> skillEntry : rowsBySkill.entrySet()) {
            List<MatrixTableResponse.MatrixRow> skillRows = skillEntry.getValue();
            if (skillRows.isEmpty()) continue;
            
            String skillName = skillRows.get(0).getSkillName();
            int skillRowCount = skillRows.size();
            
            // Create rows for this skill
            for (int i = 0; i < skillRowCount; i++) {
                MatrixTableResponse.MatrixRow matrixRow = skillRows.get(i);
                Row dataRow = sheet.createRow(rowNum++);
                
                // TT column - only first row of skill group
                if (i == 0) {
                    Cell ttCell = dataRow.createCell(colTT);
                    ttCell.setCellValue(matrixRow.getRowNumber());
                    ttCell.setCellStyle(skillHeaderStyle);
                }
                
                // Skill column - only first row of skill group
                if (i == 0) {
                    Cell skillCell = dataRow.createCell(colSkill);
                    skillCell.setCellValue(skillName);
                    skillCell.setCellStyle(skillHeaderStyle);
                }
                
                // Content column
                Cell contentCell = dataRow.createCell(colContent);
                contentCell.setCellValue(matrixRow.getTopicsDescription());
                contentCell.setCellStyle(dataStyle);
                
                // Level/Question type cells
                currentCol = colFirstLevel;
                for (MatrixTableResponse.LevelColumn level : levels) {
                    // Find cell for this level
                    MatrixTableResponse.MatrixCell cell = matrixRow.getCells().stream()
                            .filter(c -> c.getLevelId().equals(level.getLevelId()))
                            .findFirst()
                            .orElse(null);
                    
                    // TN cell
                    Cell tnCell = dataRow.createCell(currentCol);
                    if (cell != null) {
                        MatrixTableResponse.MatrixCell tnCellData = matrixRow.getCells().stream()
                                .filter(c -> c.getLevelId().equals(level.getLevelId()) 
                                        && "TN".equals(c.getQuestionTypeCode()))
                                .findFirst()
                                .orElse(null);
                        if (tnCellData != null && tnCellData.getQuantity() != null && tnCellData.getQuantity() > 0) {
                            tnCell.setCellValue(tnCellData.getQuantity());
                            // Add asterisk for special cases (e.g., writing skill with quantity 1)
                            if (tnCellData.getQuantity() == 1 && skillName != null && 
                                    (skillName.contains("Viết") || skillName.contains("Writing"))) {
                                tnCell.setCellValue(tnCellData.getQuantity() + "*");
                            }
                        }
                    }
                    tnCell.setCellStyle(dataStyle);
                    
                    // TL cell
                    Cell tlCell = dataRow.createCell(currentCol + 1);
                    if (cell != null) {
                        MatrixTableResponse.MatrixCell tlCellData = matrixRow.getCells().stream()
                                .filter(c -> c.getLevelId().equals(level.getLevelId()) 
                                        && "TL".equals(c.getQuestionTypeCode()))
                                .findFirst()
                                .orElse(null);
                        if (tlCellData != null && tlCellData.getQuantity() != null && tlCellData.getQuantity() > 0) {
                            tlCell.setCellValue(tlCellData.getQuantity());
                            // Add asterisk for special cases
                            if (tlCellData.getQuantity() == 1 && skillName != null && 
                                    (skillName.contains("Viết") || skillName.contains("Writing"))) {
                                tlCell.setCellValue(tlCellData.getQuantity() + "*");
                            }
                        }
                    }
                    tlCell.setCellStyle(dataStyle);
                    
                    currentCol += 2;
                }
                
                // Total % column - only first row of skill group
                if (i == 0) {
                    Cell totalCell = dataRow.createCell(colTotalPercent);
                    // Calculate skill percentage
                    int skillTotal = skillRows.stream()
                            .mapToInt(r -> r.getRowTotal() != null ? r.getRowTotal() : 0)
                            .sum();
                    if (matrixTable.getTotalQuestions() != null && matrixTable.getTotalQuestions() > 0) {
                        double skillPercent = (skillTotal * 100.0) / matrixTable.getTotalQuestions();
                        totalCell.setCellValue((int) Math.round(skillPercent));
                    } else {
                        totalCell.setCellValue(skillTotal);
                    }
                    totalCell.setCellStyle(skillHeaderStyle);
                }
            }
            
            // Merge cells for skill group after all rows are created
            if (skillRowCount > 1) {
                int firstRowOfSkill = rowNum - skillRowCount;
                int lastRowOfSkill = rowNum - 1;
                sheet.addMergedRegion(new CellRangeAddress(firstRowOfSkill, lastRowOfSkill, colTT, colTT));
                sheet.addMergedRegion(new CellRangeAddress(firstRowOfSkill, lastRowOfSkill, colSkill, colSkill));
                sheet.addMergedRegion(new CellRangeAddress(firstRowOfSkill, lastRowOfSkill, colTotalPercent, colTotalPercent));
            }
        }
        
        // Summary row: "Tỉ lệ %"
        Row summaryRow = sheet.createRow(rowNum++);
        createCell(summaryRow, colTT, "Tỉ lệ %", summaryStyle);
        createCell(summaryRow, colSkill, "", summaryStyle);
        createCell(summaryRow, colContent, "", summaryStyle);
        
        currentCol = colFirstLevel;
        if (summary != null && summary.getLevelSummaries() != null) {
            for (MatrixTableResponse.LevelColumn level : levels) {
                MatrixTableResponse.LevelSummary levelSummary = summary.getLevelSummaries().stream()
                        .filter(s -> s.getLevelId().equals(level.getLevelId()))
                        .findFirst()
                        .orElse(null);
                
                // TN cell with quantity and percentage
                Cell tnCell = summaryRow.createCell(currentCol);
                if (levelSummary != null && levelSummary.getMultipleChoiceCount() != null && levelSummary.getMultipleChoiceCount() > 0) {
                    double percentage = 0;
                    if (summary.getGrandTotal() != null && summary.getGrandTotal() > 0) {
                        percentage = (levelSummary.getMultipleChoiceCount() * 100.0) / summary.getGrandTotal();
                    }
                    tnCell.setCellValue(levelSummary.getMultipleChoiceCount() + "\n" + (int) Math.round(percentage) + "%");
                }
                tnCell.setCellStyle(summaryStyle);
                
                // TL cell with quantity and percentage
                Cell tlCell = summaryRow.createCell(currentCol + 1);
                if (levelSummary != null && levelSummary.getEssayCount() != null && levelSummary.getEssayCount() > 0) {
                    double percentage = 0;
                    if (summary.getGrandTotal() != null && summary.getGrandTotal() > 0) {
                        percentage = (levelSummary.getEssayCount() * 100.0) / summary.getGrandTotal();
                    }
                    tlCell.setCellValue(levelSummary.getEssayCount() + "\n" + (int) Math.round(percentage) + "%");
                }
                tlCell.setCellStyle(summaryStyle);
                
                currentCol += 2;
            }
        }
        
        // Total cell for "Tỉ lệ %" row
        Cell totalPercentCell = summaryRow.createCell(colTotalPercent);
        if (summary != null && summary.getGrandTotal() != null) {
            totalPercentCell.setCellValue(summary.getGrandTotal() + "\n100%");
        }
        totalPercentCell.setCellStyle(summaryStyle);
        
        // Summary row: "Tổng"
        Row totalRow = sheet.createRow(rowNum++);
        createCell(totalRow, colTT, "Tổng", totalStyle);
        createCell(totalRow, colSkill, "", totalStyle);
        createCell(totalRow, colContent, "", totalStyle);
        
        currentCol = colFirstLevel;
        if (summary != null && summary.getLevelSummaries() != null) {
            for (MatrixTableResponse.LevelColumn level : levels) {
                MatrixTableResponse.LevelSummary levelSummary = summary.getLevelSummaries().stream()
                        .filter(s -> s.getLevelId().equals(level.getLevelId()))
                        .findFirst()
                        .orElse(null);
                
                // Merge 2 columns for total (TN + TL combined)
                Cell totalLevelCell = totalRow.createCell(currentCol);
                if (levelSummary != null && levelSummary.getPercentage() != null) {
                    totalLevelCell.setCellValue((int) Math.round(levelSummary.getPercentage()) + "%");
                }
                totalLevelCell.setCellStyle(totalStyle);
                sheet.addMergedRegion(new CellRangeAddress(rowNum - 1, rowNum - 1, currentCol, currentCol + 1));
                currentCol += 2;
            }
        }
        
        // Total cell for "Tổng" row
        Cell grandTotalCell = totalRow.createCell(colTotalPercent);
        grandTotalCell.setCellValue("100%");
        grandTotalCell.setCellStyle(totalStyle);
        
        // Auto-size columns
        for (int i = 0; i <= colTotalPercent; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    /**
     * Create matrix information sheet
     */
    private void createMatrixInfoSheet(Sheet sheet, MatrixTableResponse matrixTable, 
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("THÔNG TIN MA TRẬN ĐỀ");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 1));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        createCell(headerRow, 0, "Thông tin", headerStyle);
        createCell(headerRow, 1, "Giá trị", headerStyle);

        // Matrix Name
        createInfoRow(sheet, rowNum++, "Tên ma trận", 
                matrixTable.getMatrixName() != null ? matrixTable.getMatrixName() : "", dataStyle);

        // Grade
        createInfoRow(sheet, rowNum++, "Khối lớp", 
                matrixTable.getGradeName() != null ? matrixTable.getGradeName() : "", dataStyle);

        // Assessment Type
        createInfoRow(sheet, rowNum++, "Loại đánh giá", 
                matrixTable.getAssessmentTypeLabel() != null ? matrixTable.getAssessmentTypeLabel() : "", dataStyle);

        // Total Questions
        createInfoRow(sheet, rowNum++, "Tổng số câu hỏi", 
                matrixTable.getTotalQuestions() != null ? matrixTable.getTotalQuestions().toString() : "0", dataStyle);

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    /**
     * Create percentage sheet
     */
    private void createPercentageSheet(Sheet sheet, MatrixPercentageResponse percentage, 
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        log.info("Creating percentage sheet - Reading: {}, Writing: {}, Recognition: {}, Understanding: {}, Basic: {}, Advanced={}",
            percentage.getPercentageReading(),
            percentage.getPercentageWriting(),
            percentage.getPercentageRecognition(),
            percentage.getPercentageUnderstanding(),
            percentage.getPercentageBasic(),
            percentage.getPercentageAdvanced());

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

        // Difficulty group percentages - always show all rows, use "0%" if null
        String basicValue = (percentage.getPercentageBasic() != null)
            ? percentage.getPercentageBasic().toString() + "%"
            : "0%";
        createInfoRow(sheet, rowNum++, "Cơ bản", basicValue, dataStyle);

        String advancedValue = (percentage.getPercentageAdvanced() != null)
            ? percentage.getPercentageAdvanced().toString() + "%"
            : "0%";
        createInfoRow(sheet, rowNum++, "Nâng cao", advancedValue, dataStyle);

        rowNum++; // Skip a row

        // Total Score
        String totalScoreValue = (percentage.getTotalScore() != null)
            ? percentage.getTotalScore().toString() + " điểm"
            : "0 điểm";
        createInfoRow(sheet, rowNum++, "Tổng điểm", totalScoreValue, dataStyle);

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    /**
     * Create matrix details sheet with list format
     */
    private void createMatrixDetailsSheet(Sheet sheet, MatrixTableResponse matrixTable,
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("CHI TIẾT MA TRẬN");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 5));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        createCell(headerRow, 0, "STT", headerStyle);
        createCell(headerRow, 1, "Chủ đề", headerStyle);
        createCell(headerRow, 2, "Mức độ", headerStyle);
        createCell(headerRow, 3, "Loại câu hỏi", headerStyle);
        createCell(headerRow, 4, "Kỹ năng", headerStyle);
        createCell(headerRow, 5, "Số lượng", headerStyle);

        // Data rows
        int stt = 1;
        for (MatrixTableResponse.MatrixRow matrixRow : matrixTable.getRows()) {
            for (MatrixTableResponse.MatrixCell cell : matrixRow.getCells()) {
                if (cell.getQuantity() != null && cell.getQuantity() > 0) {
                    Row dataRow = sheet.createRow(rowNum++);
                    createCell(dataRow, 0, String.valueOf(stt++), dataStyle);
                    createCell(dataRow, 1, matrixRow.getTopicsDescription(), dataStyle);
                    createCell(dataRow, 2, cell.getLevelName(), dataStyle);
                    createCell(dataRow, 3, cell.getQuestionTypeName(), dataStyle);
                    createCell(dataRow, 4, matrixRow.getSkillName(), dataStyle);
                    createCell(dataRow, 5, cell.getQuantity().toString(), dataStyle);
                }
            }
        }

        // Auto-size columns
        for (int i = 0; i < 6; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    /**
     * Helper method to create an info row (label, value)
     */
    private void createInfoRow(Sheet sheet, int rowNum, String label, String value, CellStyle dataStyle) {
        Row row = sheet.createRow(rowNum);
        createCell(row, 0, label, dataStyle);
        createCell(row, 1, value, dataStyle);
    }

    private void createCell(Row row, int col, String value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value != null ? value : "");
        if (style != null) {
            cell.setCellStyle(style);
        }
    }
    
    private void createCell(Row row, int col, double value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value);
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
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }
    
    private CellStyle createSkillHeaderStyle(Workbook workbook) {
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
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }
    
    private CellStyle createSummaryStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.YELLOW.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setWrapText(true);
        return style;
    }
    
    private CellStyle createTotalStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 11);
        font.setColor(IndexedColors.RED.getIndex());
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.ROSE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        return style;
    }

    /**
     * Generate Excel file for revenue report
     */
    public Resource generateRevenueReportExcel(RevenueReportResponse report) {
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Create styles
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle titleStyle = createTitleStyle(workbook);
            CellStyle dataStyle = createDataStyle(workbook);
            CellStyle summaryStyle = createSummaryStyle(workbook);

            // Sheet 1: Summary
            Sheet summarySheet = workbook.createSheet("Tổng quan");
            createRevenueSummarySheet(summarySheet, report, titleStyle, headerStyle, dataStyle, summaryStyle);

            // Sheet 2: Transactions
            Sheet transactionsSheet = workbook.createSheet("Giao dịch");
            createRevenueTransactionsSheet(transactionsSheet, report, titleStyle, headerStyle, dataStyle);

            // Sheet 3: By Type
            Sheet byTypeSheet = workbook.createSheet("Theo loại");
            createRevenueByTypeSheet(byTypeSheet, report, titleStyle, headerStyle, dataStyle);

            // Sheet 4: By Date
            Sheet byDateSheet = workbook.createSheet("Theo ngày");
            createRevenueByDateSheet(byDateSheet, report, titleStyle, headerStyle, dataStyle);

            workbook.write(out);
            return new ByteArrayResource(out.toByteArray());

        } catch (IOException e) {
            log.error("Error generating revenue report Excel", e);
            throw new RuntimeException("Failed to generate revenue report Excel file", e);
        }
    }

    private void createRevenueSummarySheet(Sheet sheet, RevenueReportResponse report,
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle, CellStyle summaryStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("BÁO CÁO DOANH THU");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 3));

        rowNum++; // Skip a row

        // Period
        createInfoRow(sheet, rowNum++, "Từ ngày", 
                report.getStartDate() != null ? report.getStartDate().toString() : "", dataStyle);
        createInfoRow(sheet, rowNum++, "Đến ngày", 
                report.getEndDate() != null ? report.getEndDate().toString() : "", dataStyle);

        rowNum++; // Skip a row

        // Summary headers
        Row summaryHeaderRow = sheet.createRow(rowNum++);
        createCell(summaryHeaderRow, 0, "Chỉ tiêu", headerStyle);
        createCell(summaryHeaderRow, 1, "Giá trị", headerStyle);

        // Summary data
        createInfoRow(sheet, rowNum++, "Tổng doanh thu (điểm)", 
                report.getTotalRevenue() != null ? report.getTotalRevenue().toString() : "0", summaryStyle);
        createInfoRow(sheet, rowNum++, "Tổng điểm kiếm được", 
                report.getTotalPointsEarned() != null ? report.getTotalPointsEarned().toString() : "0", summaryStyle);
        createInfoRow(sheet, rowNum++, "Tổng điểm đã đổi", 
                report.getTotalPointsExchanged() != null ? report.getTotalPointsExchanged().toString() : "0", summaryStyle);
        createInfoRow(sheet, rowNum++, "Tổng token đã sử dụng", 
                report.getTotalTokensUsed() != null ? report.getTotalTokensUsed().toString() : "0", summaryStyle);
        createInfoRow(sheet, rowNum++, "Tổng số giao dịch", 
                report.getTotalTransactions() != null ? report.getTotalTransactions().toString() : "0", summaryStyle);

        // Auto-size columns
        for (int i = 0; i < 2; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createRevenueTransactionsSheet(Sheet sheet, RevenueReportResponse report,
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("CHI TIẾT GIAO DỊCH");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 7));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        createCell(headerRow, 0, "STT", headerStyle);
        createCell(headerRow, 1, "ID Giao dịch", headerStyle);
        createCell(headerRow, 2, "Người dùng", headerStyle);
        createCell(headerRow, 3, "Email", headerStyle);
        createCell(headerRow, 4, "Loại giao dịch", headerStyle);
        createCell(headerRow, 5, "Thay đổi điểm", headerStyle);
        createCell(headerRow, 6, "Thay đổi token", headerStyle);
        createCell(headerRow, 7, "Ngày giao dịch", headerStyle);

        // Data rows
        int stt = 1;
        for (RevenueReportResponse.RevenueItem item : report.getItems()) {
            Row dataRow = sheet.createRow(rowNum++);
            createCell(dataRow, 0, String.valueOf(stt++), dataStyle);
            createCell(dataRow, 1, item.getTransactionId() != null ? item.getTransactionId().toString() : "", dataStyle);
            createCell(dataRow, 2, item.getUserName() != null ? item.getUserName() : "", dataStyle);
            createCell(dataRow, 3, item.getUserEmail() != null ? item.getUserEmail() : "", dataStyle);
            createCell(dataRow, 4, item.getTransactionType() != null ? item.getTransactionType() : "", dataStyle);
            createCell(dataRow, 5, item.getPointsChange() != null ? item.getPointsChange().toString() : "0", dataStyle);
            createCell(dataRow, 6, item.getTokensChange() != null ? item.getTokensChange().toString() : "0", dataStyle);
            createCell(dataRow, 7, item.getTransactionDate() != null ? item.getTransactionDate().toString() : "", dataStyle);
        }

        // Auto-size columns
        for (int i = 0; i < 8; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createRevenueByTypeSheet(Sheet sheet, RevenueReportResponse report,
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("DOANH THU THEO LOẠI GIAO DỊCH");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 3));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        createCell(headerRow, 0, "Loại giao dịch", headerStyle);
        createCell(headerRow, 1, "Số lượng", headerStyle);
        createCell(headerRow, 2, "Tổng điểm", headerStyle);
        createCell(headerRow, 3, "Tổng token", headerStyle);

        // Data rows
        for (RevenueReportResponse.RevenueByType item : report.getRevenueByType()) {
            Row dataRow = sheet.createRow(rowNum++);
            createCell(dataRow, 0, item.getTransactionType() != null ? item.getTransactionType() : "", dataStyle);
            createCell(dataRow, 1, item.getCount() != null ? item.getCount().toString() : "0", dataStyle);
            createCell(dataRow, 2, item.getTotalPoints() != null ? item.getTotalPoints().toString() : "0", dataStyle);
            createCell(dataRow, 3, item.getTotalTokens() != null ? item.getTotalTokens().toString() : "0", dataStyle);
        }

        // Auto-size columns
        for (int i = 0; i < 4; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createRevenueByDateSheet(Sheet sheet, RevenueReportResponse report,
            CellStyle titleStyle, CellStyle headerStyle, CellStyle dataStyle) {
        int rowNum = 0;

        // Title
        Row titleRow = sheet.createRow(rowNum++);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("DOANH THU THEO NGÀY");
        titleCell.setCellStyle(titleStyle);
        sheet.addMergedRegion(new CellRangeAddress(0, 0, 0, 3));

        rowNum++; // Skip a row

        // Headers
        Row headerRow = sheet.createRow(rowNum++);
        createCell(headerRow, 0, "Ngày", headerStyle);
        createCell(headerRow, 1, "Số lượng", headerStyle);
        createCell(headerRow, 2, "Tổng điểm", headerStyle);
        createCell(headerRow, 3, "Tổng token", headerStyle);

        // Data rows
        for (RevenueReportResponse.RevenueByDate item : report.getRevenueByDate()) {
            Row dataRow = sheet.createRow(rowNum++);
            createCell(dataRow, 0, item.getDate() != null ? item.getDate().toString() : "", dataStyle);
            createCell(dataRow, 1, item.getCount() != null ? item.getCount().toString() : "0", dataStyle);
            createCell(dataRow, 2, item.getTotalPoints() != null ? item.getTotalPoints().toString() : "0", dataStyle);
            createCell(dataRow, 3, item.getTotalTokens() != null ? item.getTotalTokens().toString() : "0", dataStyle);
        }

        // Auto-size columns
        for (int i = 0; i < 4; i++) {
            sheet.autoSizeColumn(i);
        }
    }
}

