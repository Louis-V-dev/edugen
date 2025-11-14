package fpt.edugen_be.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;

/**
 * Generator for SCORM manifest files (imsmanifest.xml)
 * Supports SCORM 1.2 and SCORM 2004 formats
 */
@Component
@Slf4j
public class ScormManifestGenerator {

    /**
     * Generate SCORM 1.2 manifest XML
     */
    public byte[] generateScorm12Manifest(String examName, String examId) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream();
             OutputStreamWriter writer = new OutputStreamWriter(out, StandardCharsets.UTF_8)) {

            writer.write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
            writer.write("<manifest identifier=\"EduGen_" + examId + "\" ");
            writer.write("version=\"1.0\" ");
            writer.write("xmlns=\"http://www.imsproject.org/xsd/imscp_rootv1p1p2\" ");
            writer.write("xmlns:adlcp=\"http://www.adlnet.org/xsd/adlcp_rootv1p2\" ");
            writer.write("xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" ");
            writer.write("xsi:schemaLocation=\"http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd ");
            writer.write("http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd\">\n");

            writer.write("  <metadata>\n");
            writer.write("    <schema>ADL SCORM</schema>\n");
            writer.write("    <schemaversion>1.2</schemaversion>\n");
            writer.write("  </metadata>\n");

            writer.write("  <organizations default=\"EduGen_Org\">\n");
            writer.write("    <organization identifier=\"EduGen_Org\">\n");
            writer.write("      <title>" + escapeXml(examName) + "</title>\n");
            writer.write("      <item identifier=\"ITEM_1\" identifierref=\"RES_1\">\n");
            writer.write("        <title>" + escapeXml(examName) + "</title>\n");
            writer.write("      </item>\n");
            writer.write("    </organization>\n");
            writer.write("  </organizations>\n");

            writer.write("  <resources>\n");
            writer.write("    <resource identifier=\"RES_1\" type=\"webcontent\" adlcp:scormtype=\"sco\" href=\"index.html\">\n");
            writer.write("      <file href=\"index.html\"/>\n");
            writer.write("    </resource>\n");
            writer.write("  </resources>\n");

            writer.write("</manifest>\n");
            writer.flush();

            return out.toByteArray();

        } catch (IOException e) {
            log.error("Error generating SCORM 1.2 manifest", e);
            throw new RuntimeException("Failed to generate SCORM manifest", e);
        }
    }

    /**
     * Generate SCORM 2004 manifest XML
     */
    public byte[] generateScorm2004Manifest(String examName, String examId) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream();
             OutputStreamWriter writer = new OutputStreamWriter(out, StandardCharsets.UTF_8)) {

            writer.write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
            writer.write("<manifest identifier=\"EduGen_" + examId + "\" ");
            writer.write("version=\"1.0\" ");
            writer.write("xmlns=\"http://www.imsglobal.org/xsd/imscp_v1p1\" ");
            writer.write("xmlns:adlcp=\"http://www.adlnet.org/xsd/adlcp_v1p3\" ");
            writer.write("xmlns:adlseq=\"http://www.adlnet.org/xsd/adlseq_v1p3\" ");
            writer.write("xmlns:adlnav=\"http://www.adlnet.org/xsd/adlnav_v1p3\" ");
            writer.write("xmlns:imsss=\"http://www.imsglobal.org/xsd/imsss\" ");
            writer.write("xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" ");
            writer.write("xsi:schemaLocation=\"http://www.imsglobal.org/xsd/imscp_v1p1 imscp_v1p1.xsd ");
            writer.write("http://www.adlnet.org/xsd/adlcp_v1p3 adlcp_v1p3.xsd ");
            writer.write("http://www.adlnet.org/xsd/adlseq_v1p3 adlseq_v1p3.xsd ");
            writer.write("http://www.adlnet.org/xsd/adlnav_v1p3 adlnav_v1p3.xsd\">\n");

            writer.write("  <metadata>\n");
            writer.write("    <schema>ADL SCORM</schema>\n");
            writer.write("    <schemaversion>2004 4th Edition</schemaversion>\n");
            writer.write("    <adlcp:location>metadata.xml</adlcp:location>\n");
            writer.write("  </metadata>\n");

            writer.write("  <organizations default=\"EduGen_Org\">\n");
            writer.write("    <organization identifier=\"EduGen_Org\">\n");
            writer.write("      <title>" + escapeXml(examName) + "</title>\n");
            writer.write("      <item identifier=\"ITEM_1\" identifierref=\"RES_1\">\n");
            writer.write("        <title>" + escapeXml(examName) + "</title>\n");
            writer.write("        <adlcp:masteryscore>80</adlcp:masteryscore>\n");
            writer.write("      </item>\n");
            writer.write("    </organization>\n");
            writer.write("  </organizations>\n");

            writer.write("  <resources>\n");
            writer.write("    <resource identifier=\"RES_1\" type=\"webcontent\" adlcp:scormtype=\"sco\" href=\"index.html\">\n");
            writer.write("      <file href=\"index.html\"/>\n");
            writer.write("      <dependency identifierref=\"RES_COMMON\"/>\n");
            writer.write("    </resource>\n");
            writer.write("    <resource identifier=\"RES_COMMON\" type=\"webcontent\" adlcp:scormtype=\"asset\">\n");
            writer.write("      <file href=\"common.js\"/>\n");
            writer.write("    </resource>\n");
            writer.write("  </resources>\n");

            writer.write("</manifest>\n");
            writer.flush();

            return out.toByteArray();

        } catch (IOException e) {
            log.error("Error generating SCORM 2004 manifest", e);
            throw new RuntimeException("Failed to generate SCORM manifest", e);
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

