package fpt.edugen_be.util;

import fpt.edugen_be.dto.response.MatrixTableResponse;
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
     * Generate Excel file for matrix export in table format matching the image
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

            // Create single sheet with table format
            Sheet sheet = workbook.createSheet("Ma trận đề");
            createMatrixTableSheet(sheet, matrixTable, titleStyle, headerStyle, dataStyle, 
                    skillHeaderStyle, summaryStyle, totalStyle);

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
}

