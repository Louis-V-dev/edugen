package fpt.edugen_be.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;

/**
 * Generator for QTI (Question and Test Interoperability) XML files
 * Supports QTI 2.1 and QTI 2.2 formats
 */
@Component
@Slf4j
public class QtiXmlGenerator {

    /**
     * Generate QTI 2.1/2.2 assessment XML
     */
    public byte[] generateQtiAssessment(String examName, String examId, int questionCount) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream();
             OutputStreamWriter writer = new OutputStreamWriter(out, StandardCharsets.UTF_8)) {

            writer.write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
            writer.write("<assessmentTest xmlns=\"http://www.imsglobal.org/xsd/imsqti_v2p1\" ");
            writer.write("xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" ");
            writer.write("xsi:schemaLocation=\"http://www.imsglobal.org/xsd/imsqti_v2p1 ");
            writer.write("http://www.imsglobal.org/xsd/imsqti_v2p1.xsd\" ");
            writer.write("identifier=\"" + escapeXml(examId) + "\" ");
            writer.write("title=\"" + escapeXml(examName) + "\">\n");

            writer.write("  <outcomeDeclaration identifier=\"SCORE\" cardinality=\"single\" baseType=\"float\">\n");
            writer.write("    <defaultValue>\n");
            writer.write("      <value>0</value>\n");
            writer.write("    </defaultValue>\n");
            writer.write("  </outcomeDeclaration>\n");

            writer.write("  <outcomeDeclaration identifier=\"MAXSCORE\" cardinality=\"single\" baseType=\"float\">\n");
            writer.write("    <defaultValue>\n");
            writer.write("      <value>" + questionCount + "</value>\n");
            writer.write("    </defaultValue>\n");
            writer.write("  </outcomeDeclaration>\n");

            writer.write("  <testPart identifier=\"testpart1\" navigationMode=\"linear\" submissionMode=\"individual\">\n");
            writer.write("    <assessmentSection identifier=\"section1\" title=\"" + escapeXml(examName) + "\">\n");
            writer.write("      <assessmentItemRef identifier=\"ITEM_1\" href=\"item1.xml\"/>\n");
            writer.write("    </assessmentSection>\n");
            writer.write("  </testPart>\n");

            writer.write("  <outcomeProcessing>\n");
            writer.write("    <outcomeCondition>\n");
            writer.write("      <outcomeIf>\n");
            writer.write("        <gte>\n");
            writer.write("          <variable identifier=\"SCORE\"/>\n");
            writer.write("          <baseValue baseType=\"float\">0</baseValue>\n");
            writer.write("        </gte>\n");
            writer.write("      </outcomeIf>\n");
            writer.write("    </outcomeCondition>\n");
            writer.write("  </outcomeProcessing>\n");

            writer.write("</assessmentTest>\n");
            writer.flush();

            return out.toByteArray();

        } catch (IOException e) {
            log.error("Error generating QTI assessment XML", e);
            throw new RuntimeException("Failed to generate QTI XML", e);
        }
    }

    /**
     * Generate QTI item XML for a single question
     */
    public byte[] generateQtiItem(String questionId, String questionText, String questionType) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream();
             OutputStreamWriter writer = new OutputStreamWriter(out, StandardCharsets.UTF_8)) {

            writer.write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
            writer.write("<assessmentItem xmlns=\"http://www.imsglobal.org/xsd/imsqti_v2p1\" ");
            writer.write("xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" ");
            writer.write("xsi:schemaLocation=\"http://www.imsglobal.org/xsd/imsqti_v2p1 ");
            writer.write("http://www.imsglobal.org/xsd/imsqti_v2p1.xsd\" ");
            writer.write("identifier=\"" + escapeXml(questionId) + "\" ");
            writer.write("title=\"" + escapeXml(questionText.length() > 50 ? questionText.substring(0, 50) : questionText) + "\" ");
            writer.write("adaptive=\"false\" timeDependent=\"false\">\n");

            writer.write("  <responseDeclaration identifier=\"RESPONSE\" cardinality=\"single\" baseType=\"identifier\">\n");
            writer.write("    <correctResponse>\n");
            writer.write("      <value>CORRECT</value>\n");
            writer.write("    </correctResponse>\n");
            writer.write("  </responseDeclaration>\n");

            writer.write("  <outcomeDeclaration identifier=\"SCORE\" cardinality=\"single\" baseType=\"float\">\n");
            writer.write("    <defaultValue>\n");
            writer.write("      <value>0</value>\n");
            writer.write("    </defaultValue>\n");
            writer.write("  </outcomeDeclaration>\n");

            writer.write("  <itemBody>\n");
            writer.write("    <p>" + escapeXml(questionText) + "</p>\n");
            writer.write("    <choiceInteraction responseIdentifier=\"RESPONSE\" shuffle=\"false\" maxChoices=\"1\">\n");
            writer.write("      <simpleChoice identifier=\"A\">Option A</simpleChoice>\n");
            writer.write("      <simpleChoice identifier=\"B\">Option B</simpleChoice>\n");
            writer.write("      <simpleChoice identifier=\"C\">Option C</simpleChoice>\n");
            writer.write("      <simpleChoice identifier=\"D\">Option D</simpleChoice>\n");
            writer.write("    </choiceInteraction>\n");
            writer.write("  </itemBody>\n");

            writer.write("  <responseProcessing template=\"http://www.imsglobal.org/question/qti_v2p1/rptemplates/match_correct\"/>\n");

            writer.write("</assessmentItem>\n");
            writer.flush();

            return out.toByteArray();

        } catch (IOException e) {
            log.error("Error generating QTI item XML", e);
            throw new RuntimeException("Failed to generate QTI item XML", e);
        }
    }

    private String escapeXml(String text) {
        if (text == null) {
            return "";
        }
        return text.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }
}

