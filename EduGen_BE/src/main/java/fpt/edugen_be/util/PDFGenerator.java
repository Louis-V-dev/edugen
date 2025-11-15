package fpt.edugen_be.util;

import fpt.edugen_be.dto.response.LessonPlanActivityResponse;
import fpt.edugen_be.dto.response.LessonPlanAssessmentResponse;
import fpt.edugen_be.dto.response.LessonPlanResponse;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Component
@Slf4j
public class PDFGenerator {

    private static final float MARGIN = 50f;
    private static final float LINE_HEIGHT = 20f;
    private static final float TITLE_FONT_SIZE = 18f;
    private static final float HEADING_FONT_SIZE = 14f;
    private static final float BODY_FONT_SIZE = 11f;
    private static final float SMALL_FONT_SIZE = 9f;
    
    // Font paths that support Vietnamese (common system fonts)
    private static final String[] VIETNAMESE_FONT_PATHS = {
        "C:/Windows/Fonts/arial.ttf",           // Windows Arial
        "C:/Windows/Fonts/times.ttf",           // Windows Times New Roman
        "C:/Windows/Fonts/tahoma.ttf",         // Windows Tahoma
        "/System/Library/Fonts/Helvetica.ttc",  // macOS Helvetica
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", // Linux DejaVu
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf" // Linux Liberation
    };
    
    private PDFont regularFont;
    private PDFont boldFont;

    /**
     * Load Vietnamese-supporting fonts
     */
    private void loadFonts(PDDocument document) {
        try {
            // Try to load a system font that supports Vietnamese
            for (String fontPath : VIETNAMESE_FONT_PATHS) {
                try {
                    java.io.File fontFile = new java.io.File(fontPath);
                    if (fontFile.exists()) {
                        regularFont = PDType0Font.load(document, fontFile);
                        // Try to load bold version
                        String boldPath = fontPath.replace(".ttf", "bd.ttf")
                                .replace("arial.ttf", "arialbd.ttf")
                                .replace("times.ttf", "timesbd.ttf")
                                .replace("tahoma.ttf", "tahomabd.ttf");
                        java.io.File boldFile = new java.io.File(boldPath);
                        if (boldFile.exists()) {
                            boldFont = PDType0Font.load(document, boldFile);
                        } else {
                            boldFont = regularFont; // Use regular as fallback
                        }
                        log.info("Loaded Vietnamese font from: {}", fontPath);
                        return;
                    }
                } catch (Exception e) {
                    // Continue to next font
                    log.debug("Could not load font from {}: {}", fontPath, e.getMessage());
                }
            }
            
            // Fallback to standard fonts (will have issues with Vietnamese characters)
            log.warn("No Vietnamese font found, using standard fonts (Vietnamese characters may not display correctly)");
            regularFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            boldFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
        } catch (Exception e) {
            log.error("Error loading fonts, using fallback", e);
            regularFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            boldFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
        }
    }

    /**
     * Generate PDF file for lesson plan export
     */
    public Resource generateLessonPlanPDF(LessonPlanResponse lessonPlan) {
        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Load fonts that support Vietnamese
            loadFonts(document);

            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                float yPosition = PDRectangle.A4.getHeight() - MARGIN;
                float pageWidth = PDRectangle.A4.getWidth() - (2 * MARGIN);
                float currentY = yPosition;

                // Title
                contentStream.beginText();
                contentStream.setFont(boldFont, TITLE_FONT_SIZE);
                contentStream.newLineAtOffset(MARGIN, currentY);
                contentStream.showText("GIÁO ÁN");
                contentStream.endText();
                currentY -= (LINE_HEIGHT + 10);

                // Lesson Plan Title
                if (lessonPlan.getTitle() != null && !lessonPlan.getTitle().isEmpty()) {
                    currentY = addTextLine(contentStream, lessonPlan.getTitle(), 
                            MARGIN, currentY, HEADING_FONT_SIZE, true);
                    currentY -= 5;
                }

                // Basic Information Section
                currentY = addSection(contentStream, "THÔNG TIN CHUNG", currentY, pageWidth);
                
                if (lessonPlan.getGrade() != null) {
                    currentY = addTextLine(contentStream, "Khối lớp: " + lessonPlan.getGrade(), 
                            MARGIN, currentY, BODY_FONT_SIZE, false);
                }
                
                if (lessonPlan.getLesson() != null) {
                    currentY = addTextLine(contentStream, "Bài học: " + lessonPlan.getLesson(), 
                            MARGIN, currentY, BODY_FONT_SIZE, false);
                }
                
                if (lessonPlan.getDuration() != null) {
                    currentY = addTextLine(contentStream, "Thời lượng: " + lessonPlan.getDuration() + " phút", 
                            MARGIN, currentY, BODY_FONT_SIZE, false);
                }
                
                if (lessonPlan.getStudents() != null) {
                    currentY = addTextLine(contentStream, "Số học sinh: " + lessonPlan.getStudents(), 
                            MARGIN, currentY, BODY_FONT_SIZE, false);
                }
                
                if (lessonPlan.getStatus() != null) {
                    String statusText = switch (lessonPlan.getStatus()) {
                        case "DRAFT" -> "Bản nháp";
                        case "PUBLISHED" -> "Đã xuất bản";
                        case "ARCHIVED" -> "Đã lưu trữ";
                        default -> lessonPlan.getStatus();
                    };
                    currentY = addTextLine(contentStream, "Trạng thái: " + statusText, 
                            MARGIN, currentY, BODY_FONT_SIZE, false);
                }

                currentY -= 10;

                // Objectives Section
                if (lessonPlan.getObjectives() != null && !lessonPlan.getObjectives().isEmpty()) {
                    currentY = addSection(contentStream, "MỤC TIÊU", currentY, pageWidth);
                    for (String objective : lessonPlan.getObjectives()) {
                        currentY = addTextLine(contentStream, "• " + objective, 
                                MARGIN + 10, currentY, BODY_FONT_SIZE, false);
                        if (currentY < MARGIN + 50) {
                            page = newPage(document, contentStream);
                            currentY = PDRectangle.A4.getHeight() - MARGIN;
                        }
                    }
                    currentY -= 5;
                }

                // Materials Section
                if (lessonPlan.getMaterials() != null && !lessonPlan.getMaterials().isEmpty()) {
                    currentY = addSection(contentStream, "ĐỒ DÙNG DẠY HỌC", currentY, pageWidth);
                    for (String material : lessonPlan.getMaterials()) {
                        currentY = addTextLine(contentStream, "• " + material, 
                                MARGIN + 10, currentY, BODY_FONT_SIZE, false);
                        if (currentY < MARGIN + 50) {
                            page = newPage(document, contentStream);
                            currentY = PDRectangle.A4.getHeight() - MARGIN;
                        }
                    }
                    currentY -= 5;
                }

                // Activities Section
                if (lessonPlan.getActivities() != null && !lessonPlan.getActivities().isEmpty()) {
                    currentY = addSection(contentStream, "HOẠT ĐỘNG DẠY HỌC", currentY, pageWidth);
                    
                    for (int i = 0; i < lessonPlan.getActivities().size(); i++) {
                        LessonPlanActivityResponse activity = lessonPlan.getActivities().get(i);
                        
                        // Activity title with order
                        String activityTitle = (i + 1) + ". " + 
                                (activity.getTitle() != null ? activity.getTitle() : "Hoạt động " + (i + 1));
                        currentY = addTextLine(contentStream, activityTitle, 
                                MARGIN + 10, currentY, BODY_FONT_SIZE, true);
                        
                        if (activity.getType() != null) {
                            String typeText = switch (activity.getType()) {
                                case "INTRODUCTION" -> "Giới thiệu";
                                case "PRESENTATION" -> "Trình bày";
                                case "PRACTICE" -> "Thực hành";
                                case "ASSESSMENT" -> "Đánh giá";
                                case "CLOSURE" -> "Kết thúc";
                                default -> activity.getType();
                            };
                            currentY = addTextLine(contentStream, "   Loại: " + typeText, 
                                    MARGIN + 20, currentY, SMALL_FONT_SIZE, false);
                        }
                        
                        if (activity.getDuration() != null) {
                            currentY = addTextLine(contentStream, "   Thời lượng: " + activity.getDuration() + " phút", 
                                    MARGIN + 20, currentY, SMALL_FONT_SIZE, false);
                        }
                        
                        if (activity.getDescription() != null && !activity.getDescription().isEmpty()) {
                            currentY = addTextLine(contentStream, "   Mô tả: " + activity.getDescription(), 
                                    MARGIN + 20, currentY, BODY_FONT_SIZE, false);
                        }
                        
                        currentY -= 5;
                        
                        if (currentY < MARGIN + 50) {
                            page = newPage(document, contentStream);
                            currentY = PDRectangle.A4.getHeight() - MARGIN;
                        }
                    }
                    currentY -= 5;
                }

                // Assessment Section
                if (lessonPlan.getAssessment() != null) {
                    LessonPlanAssessmentResponse assessment = lessonPlan.getAssessment();
                    currentY = addSection(contentStream, "ĐÁNH GIÁ", currentY, pageWidth);
                    
                    if (assessment.getType() != null) {
                        String typeText = switch (assessment.getType()) {
                            case "FORMATIVE" -> "Đánh giá quá trình";
                            case "SUMMATIVE" -> "Đánh giá tổng kết";
                            default -> assessment.getType();
                        };
                        currentY = addTextLine(contentStream, "Loại đánh giá: " + typeText, 
                                MARGIN + 10, currentY, BODY_FONT_SIZE, false);
                    }
                    
                    if (assessment.getPoints() != null) {
                        currentY = addTextLine(contentStream, "Điểm số: " + assessment.getPoints(), 
                                MARGIN + 10, currentY, BODY_FONT_SIZE, false);
                    }
                    
                    if (assessment.getQuestions() != null && !assessment.getQuestions().isEmpty()) {
                        currentY = addTextLine(contentStream, "Câu hỏi đánh giá:", 
                                MARGIN + 10, currentY, BODY_FONT_SIZE, true);
                        for (String question : assessment.getQuestions()) {
                            currentY = addTextLine(contentStream, "• " + question, 
                                    MARGIN + 20, currentY, BODY_FONT_SIZE, false);
                            if (currentY < MARGIN + 50) {
                                page = newPage(document, contentStream);
                                currentY = PDRectangle.A4.getHeight() - MARGIN;
                            }
                        }
                    }
                    
                    if (assessment.getCriteria() != null && !assessment.getCriteria().isEmpty()) {
                        currentY = addTextLine(contentStream, "Tiêu chí đánh giá:", 
                                MARGIN + 10, currentY, BODY_FONT_SIZE, true);
                        for (String criteria : assessment.getCriteria()) {
                            currentY = addTextLine(contentStream, "• " + criteria, 
                                    MARGIN + 20, currentY, BODY_FONT_SIZE, false);
                            if (currentY < MARGIN + 50) {
                                page = newPage(document, contentStream);
                                currentY = PDRectangle.A4.getHeight() - MARGIN;
                            }
                        }
                    }
                }

                // Footer
                if (lessonPlan.getCreatedAt() != null) {
                    currentY = MARGIN + 20;
                    String dateText = "Ngày tạo: " + lessonPlan.getCreatedAt()
                            .format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
                    contentStream.beginText();
                    contentStream.setFont(regularFont, SMALL_FONT_SIZE);
                    contentStream.newLineAtOffset(MARGIN, currentY);
                    contentStream.showText(dateText);
                    contentStream.endText();
                }

                if (lessonPlan.getCreatedBy() != null) {
                    currentY -= LINE_HEIGHT;
                    contentStream.beginText();
                    contentStream.setFont(regularFont, SMALL_FONT_SIZE);
                    contentStream.newLineAtOffset(MARGIN, currentY);
                    contentStream.showText("Người tạo: " + lessonPlan.getCreatedBy());
                    contentStream.endText();
                }
            }

            document.save(out);
            return new ByteArrayResource(out.toByteArray());

        } catch (IOException e) {
            log.error("Error generating lesson plan PDF", e);
            throw new RuntimeException("Failed to generate lesson plan PDF", e);
        }
    }

    private float addSection(PDPageContentStream contentStream, String title, float yPosition, float pageWidth) 
            throws IOException {
        yPosition -= 15;
        contentStream.beginText();
        contentStream.setFont(boldFont, HEADING_FONT_SIZE);
        contentStream.newLineAtOffset(MARGIN, yPosition);
        contentStream.showText(title);
        contentStream.endText();
        
        // Draw underline
        contentStream.moveTo(MARGIN, yPosition - 2);
        contentStream.lineTo(MARGIN + pageWidth, yPosition - 2);
        contentStream.stroke();
        
        return yPosition - LINE_HEIGHT;
    }

    private float addTextLine(PDPageContentStream contentStream, String text, float x, float y, 
                              float fontSize, boolean bold) throws IOException {
        if (text == null || text.isEmpty()) {
            return y - LINE_HEIGHT;
        }
        
        // Remove or replace newline characters - PDFBox showText() doesn't support newlines
        // Replace newlines with spaces for better text flow
        String cleanedText = text.replace('\n', ' ').replace('\r', ' ').trim();
        if (cleanedText.isEmpty()) {
            return y - LINE_HEIGHT;
        }
        
        // Handle text wrapping
        float maxWidth = PDRectangle.A4.getWidth() - (2 * MARGIN) - (x - MARGIN);
        List<String> lines = wrapText(cleanedText, maxWidth, fontSize, bold ? boldFont : regularFont);
        
        PDFont font = bold ? boldFont : regularFont;
        
        for (String line : lines) {
            if (y < MARGIN + 50) {
                // This will be handled by the caller
                break;
            }
            
            // Remove any remaining control characters that might cause issues
            String safeLine = line.replaceAll("[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]", "");
            
            if (!safeLine.isEmpty()) {
                contentStream.beginText();
                contentStream.setFont(font, fontSize);
                contentStream.newLineAtOffset(x, y);
                contentStream.showText(safeLine);
                contentStream.endText();
                y -= LINE_HEIGHT;
            }
        }
        
        return y;
    }

    private List<String> wrapText(String text, float maxWidth, float fontSize, PDFont font) {
        try {
            List<String> lines = new java.util.ArrayList<>();
            String[] words = text.split(" ");
            StringBuilder currentLine = new StringBuilder();
            
            for (String word : words) {
                String testLine = currentLine.length() > 0 ? currentLine + " " + word : word;
                float width = font.getStringWidth(testLine) / 1000 * fontSize;
                
                if (width <= maxWidth) {
                    if (currentLine.length() > 0) {
                        currentLine.append(" ");
                    }
                    currentLine.append(word);
                } else {
                    if (currentLine.length() > 0) {
                        lines.add(currentLine.toString());
                    }
                    currentLine = new StringBuilder(word);
                }
            }
            
            if (currentLine.length() > 0) {
                lines.add(currentLine.toString());
            }
            
            return lines.isEmpty() ? List.of(text) : lines;
        } catch (IOException e) {
            log.warn("Error calculating text width, using simple wrapping", e);
            // Fallback to simple character-based wrapping
            float charWidth = fontSize * 0.5f;
            int maxCharsPerLine = (int) (maxWidth / charWidth);
            List<String> lines = new java.util.ArrayList<>();
            String[] words = text.split(" ");
            StringBuilder currentLine = new StringBuilder();
            
            for (String word : words) {
                if (currentLine.length() + word.length() + 1 <= maxCharsPerLine) {
                    if (currentLine.length() > 0) {
                        currentLine.append(" ");
                    }
                    currentLine.append(word);
                } else {
                    if (currentLine.length() > 0) {
                        lines.add(currentLine.toString());
                    }
                    currentLine = new StringBuilder(word);
                }
            }
            
            if (currentLine.length() > 0) {
                lines.add(currentLine.toString());
            }
            
            return lines.isEmpty() ? List.of(text) : lines;
        }
    }

    private PDPage newPage(PDDocument document, PDPageContentStream oldStream) throws IOException {
        oldStream.close();
        PDPage newPage = new PDPage(PDRectangle.A4);
        document.addPage(newPage);
        return newPage;
    }
}

