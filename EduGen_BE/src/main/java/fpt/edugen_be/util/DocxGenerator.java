package fpt.edugen_be.util;

import fpt.edugen_be.dto.response.ExamResponse;
import fpt.edugen_be.entity.ExamQuestion;
import fpt.edugen_be.entity.OptionEntity;
import fpt.edugen_be.entity.QuestionEntity;
import fpt.edugen_be.entity.QuestionOption;
import fpt.edugen_be.repository.QuestionOptionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.xwpf.usermodel.*;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class DocxGenerator {

    private final QuestionOptionRepository questionOptionRepository;

    /**
     * Generate DOCX document for exam (without answers)
     */
    public Resource generateExamDoc(ExamResponse exam, List<ExamQuestion> examQuestions) {
        try (XWPFDocument document = new XWPFDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Title
            XWPFParagraph titlePara = document.createParagraph();
            titlePara.setAlignment(ParagraphAlignment.CENTER);
            XWPFRun titleRun = titlePara.createRun();
            titleRun.setText(exam.getName() != null ? exam.getName() : "Đề thi");
            titleRun.setBold(true);
            titleRun.setFontSize(18);

            // Description
            if (exam.getDescription() != null && !exam.getDescription().isBlank()) {
                XWPFParagraph descPara = document.createParagraph();
                XWPFRun descRun = descPara.createRun();
                descRun.setText(exam.getDescription());
                descRun.setFontSize(12);
            }

            // Exam info
            XWPFParagraph infoPara = document.createParagraph();
            XWPFRun infoRun = infoPara.createRun();
            StringBuilder info = new StringBuilder();
            if (exam.getDurationMinutes() != null) {
                info.append("Thời gian: ").append(exam.getDurationMinutes()).append(" phút. ");
            }
            if (exam.getTotalPoints() != null) {
                info.append("Tổng điểm: ").append(exam.getTotalPoints()).append(" điểm.");
            }
            infoRun.setText(info.toString());
            infoRun.setFontSize(11);
            infoRun.setItalic(true);

            // Add spacing
            document.createParagraph();

            // Questions
            int questionNumber = 1;
            for (ExamQuestion examQuestion : examQuestions) {
                if (examQuestion.isDeleted()) {
                    continue;
                }

                // Question text
                XWPFParagraph questionPara = document.createParagraph();
                XWPFRun questionRun = questionPara.createRun();
                questionRun.setText("Câu " + questionNumber + ": " + (examQuestion.getQuestionText() != null ? examQuestion.getQuestionText() : ""));
                questionRun.setBold(true);
                questionRun.setFontSize(12);

                // Points if available
                if (examQuestion.getPoints() != null) {
                    XWPFParagraph pointsPara = document.createParagraph();
                    XWPFRun pointsRun = pointsPara.createRun();
                    pointsRun.setText("(" + examQuestion.getPoints() + " điểm)");
                    pointsRun.setFontSize(10);
                    pointsRun.setItalic(true);
                }

                // Options
                List<OptionEntity> options = getOptionsForQuestion(examQuestion.getQuestion());
                if (options != null && !options.isEmpty()) {
                    char optionLabel = 'A';
                    for (OptionEntity option : options) {
                        XWPFParagraph optionPara = document.createParagraph();
                        XWPFRun optionRun = optionPara.createRun();
                        optionRun.setText(optionLabel + ". " + (option.getOptionText() != null ? option.getOptionText() : ""));
                        optionRun.setFontSize(11);
                        optionPara.setIndentationLeft(400); // Indent options
                        optionLabel++;
                    }
                }

                questionNumber++;
                document.createParagraph(); // Spacing between questions
            }

            document.write(out);
            return new ByteArrayResource(out.toByteArray());

        } catch (IOException e) {
            log.error("Error generating exam DOCX", e);
            throw new RuntimeException("Failed to generate exam document", e);
        }
    }

    /**
     * Generate answer key document
     */
    public Resource generateAnswerKeyDoc(ExamResponse exam, List<ExamQuestion> examQuestions) {
        try (XWPFDocument document = new XWPFDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Title
            XWPFParagraph titlePara = document.createParagraph();
            titlePara.setAlignment(ParagraphAlignment.CENTER);
            XWPFRun titleRun = titlePara.createRun();
            titleRun.setText("ĐÁP ÁN - " + (exam.getName() != null ? exam.getName() : "Đề thi"));
            titleRun.setBold(true);
            titleRun.setFontSize(18);

            document.createParagraph();

            // Answer key
            int questionNumber = 1;
            for (ExamQuestion examQuestion : examQuestions) {
                if (examQuestion.isDeleted()) {
                    continue;
                }

                XWPFParagraph answerPara = document.createParagraph();
                XWPFRun answerRun = answerPara.createRun();
                answerRun.setBold(true);
                answerRun.setFontSize(12);

                StringBuilder answerText = new StringBuilder("Câu " + questionNumber + ": ");

                // Get correct answer
                List<OptionEntity> options = getOptionsForQuestion(examQuestion.getQuestion());
                if (options != null && !options.isEmpty()) {
                    char optionLabel = 'A';
                    for (OptionEntity option : options) {
                        if (Boolean.TRUE.equals(option.getIsCorrect())) {
                            answerText.append(optionLabel);
                            break;
                        }
                        optionLabel++;
                    }
                }

                // Add explanation if available
                if (examQuestion.getQuestion() != null && examQuestion.getQuestion().getExplanationText() != null) {
                    answerText.append("\nGiải thích: ").append(examQuestion.getQuestion().getExplanationText());
                }

                answerRun.setText(answerText.toString());

                questionNumber++;
                document.createParagraph();
            }

            document.write(out);
            return new ByteArrayResource(out.toByteArray());

        } catch (IOException e) {
            log.error("Error generating answer key DOCX", e);
            throw new RuntimeException("Failed to generate answer key document", e);
        }
    }

    /**
     * Get options for a question, ordered by orderIndex
     */
    private List<OptionEntity> getOptionsForQuestion(QuestionEntity question) {
        if (question == null) {
            return List.of();
        }

        List<QuestionOption> questionOptions = questionOptionRepository.findByQuestionQuestionId(question.getQuestionId());
        return questionOptions.stream()
                .map(QuestionOption::getOption)
                .filter(opt -> opt != null && !opt.isDeleted())
                .sorted((o1, o2) -> {
                    Integer idx1 = o1.getOrderIndex() != null ? o1.getOrderIndex() : 0;
                    Integer idx2 = o2.getOrderIndex() != null ? o2.getOrderIndex() : 0;
                    return idx1.compareTo(idx2);
                })
                .collect(Collectors.toList());
    }
}

