package com.codepulse.nexus.reporting.service;

import com.codepulse.nexus.reporting.dto.ProjectHealthReportResponse;
import com.codepulse.nexus.reporting.dto.SprintReportResponse;
import com.lowagie.text.Chunk;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.opencsv.CSVWriter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.StringWriter;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
public class ExportService {

    private static final Logger log = LoggerFactory.getLogger(ExportService.class);

    public byte[] exportProjectHealthPdf(ProjectHealthReportResponse report) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document();
        try {
            PdfWriter.getInstance(document, baos);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 11);

            document.add(new Paragraph("Project Health Report", titleFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Project: " + report.projectName(), normalFont));
            document.add(new Paragraph("Status: " + report.status(), normalFont));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Summary", headerFont));
            PdfPTable summaryTable = new PdfPTable(2);
            summaryTable.setWidthPercentage(100);
            addSummaryRow(summaryTable, "Total Sprints", String.valueOf(report.totalSprints()));
            addSummaryRow(summaryTable, "Active Sprints", String.valueOf(report.activeSprints()));
            addSummaryRow(summaryTable, "Completed Sprints", String.valueOf(report.completedSprints()));
            addSummaryRow(summaryTable, "Total Tasks", String.valueOf(report.totalTasks()));
            addSummaryRow(summaryTable, "Completed Tasks", String.valueOf(report.completedTasks()));
            addSummaryRow(summaryTable, "Overdue Tasks", String.valueOf(report.overdueTasks()));
            addSummaryRow(summaryTable, "Blocked Tasks", String.valueOf(report.blockedTasks()));
            document.add(summaryTable);

            document.add(new Paragraph(" "));
            document.add(new Paragraph("Tasks by Status", headerFont));
            PdfPTable statusTable = new PdfPTable(2);
            statusTable.setWidthPercentage(100);
            addHeaderRow(statusTable, "Status", "Count");
            for (Map.Entry<String, Long> entry : report.tasksByStatus().entrySet()) {
                addDataRow(statusTable, entry.getKey(), String.valueOf(entry.getValue()));
            }
            document.add(statusTable);

            if (report.riskSummary() != null && report.riskSummary().riskScore() != null) {
                document.add(new Paragraph(" "));
                document.add(new Paragraph("Risk Analysis", headerFont));
                PdfPTable riskTable = new PdfPTable(2);
                riskTable.setWidthPercentage(100);
                addSummaryRow(riskTable, "Risk Score",
                        report.riskSummary().riskScore().toPlainString() + "%");
                addSummaryRow(riskTable, "Delay Probability",
                        report.riskSummary().delayProbability() != null
                                ? report.riskSummary().delayProbability().toPlainString() + "%" : "N/A");
                addSummaryRow(riskTable, "Burnout Risk",
                        report.riskSummary().burnoutRisk() != null
                                ? report.riskSummary().burnoutRisk().toPlainString() + "%" : "N/A");
                if (report.riskSummary().recommendedAction() != null) {
                    addSummaryRow(riskTable, "Recommendation", report.riskSummary().recommendedAction());
                }
                document.add(riskTable);
            }

            document.close();
        } catch (DocumentException e) {
            log.error("Failed to generate PDF: {}", e.getMessage());
            return new byte[0];
        }
        return baos.toByteArray();
    }

    public byte[] exportSprintPdf(SprintReportResponse report) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document();
        try {
            PdfWriter.getInstance(document, baos);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 11);

            document.add(new Paragraph("Sprint Report", titleFont));
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Sprint: " + report.sprintName(), normalFont));
            document.add(new Paragraph("Project: " + report.projectName(), normalFont));
            document.add(new Paragraph("Status: " + report.status(), normalFont));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Velocity", headerFont));
            PdfPTable velTable = new PdfPTable(2);
            velTable.setWidthPercentage(100);
            addSummaryRow(velTable, "Planned Velocity", String.valueOf(report.velocityPlanned()));
            addSummaryRow(velTable, "Actual Velocity", String.valueOf(report.velocityActual()));
            addSummaryRow(velTable, "Achievement",
                    String.format("%.1f%%", report.velocityAchievement()));
            document.add(velTable);

            document.add(new Paragraph(" "));
            document.add(new Paragraph("Tasks", headerFont));
            PdfPTable taskTable = new PdfPTable(2);
            taskTable.setWidthPercentage(100);
            addSummaryRow(taskTable, "Total Tasks", String.valueOf(report.totalTasks()));
            addSummaryRow(taskTable, "Completed", String.valueOf(report.completedTasks()));
            addSummaryRow(taskTable, "In Progress", String.valueOf(report.inProgressTasks()));
            addSummaryRow(taskTable, "Blocked", String.valueOf(report.blockedTasks()));
            addSummaryRow(taskTable, "Overdue", String.valueOf(report.overdueTasks()));
            addSummaryRow(taskTable, "Story Points (Total)", String.valueOf(report.totalStoryPoints()));
            addSummaryRow(taskTable, "Story Points (Done)", String.valueOf(report.completedStoryPoints()));
            document.add(taskTable);

            document.close();
        } catch (DocumentException e) {
            log.error("Failed to generate PDF: {}", e.getMessage());
            return new byte[0];
        }
        return baos.toByteArray();
    }

    public byte[] exportProjectHealthCsv(ProjectHealthReportResponse report) {
        StringWriter sw = new StringWriter();
        CSVWriter writer = new CSVWriter(sw);
        writer.writeNext(new String[]{"Project Health Report", report.projectName()});
        writer.writeNext(new String[]{});
        writer.writeNext(new String[]{"Metric", "Value"});
        writer.writeNext(new String[]{"Status", report.status()});
        writer.writeNext(new String[]{"Total Sprints", String.valueOf(report.totalSprints())});
        writer.writeNext(new String[]{"Active Sprints", String.valueOf(report.activeSprints())});
        writer.writeNext(new String[]{"Completed Sprints", String.valueOf(report.completedSprints())});
        writer.writeNext(new String[]{"Total Tasks", String.valueOf(report.totalTasks())});
        writer.writeNext(new String[]{"Completed Tasks", String.valueOf(report.completedTasks())});
        writer.writeNext(new String[]{"Overdue Tasks", String.valueOf(report.overdueTasks())});
        writer.writeNext(new String[]{"Blocked Tasks", String.valueOf(report.blockedTasks())});
        writer.writeNext(new String[]{});
        writer.writeNext(new String[]{"Task Status", "Count"});
        for (Map.Entry<String, Long> entry : report.tasksByStatus().entrySet()) {
            writer.writeNext(new String[]{entry.getKey(), String.valueOf(entry.getValue())});
        }
        try {
            writer.close();
        } catch (Exception e) {
            log.warn("Failed to close CSV writer: {}", e.getMessage());
        }
        return sw.toString().getBytes(StandardCharsets.UTF_8);
    }

    public byte[] exportSprintCsv(SprintReportResponse report) {
        StringWriter sw = new StringWriter();
        CSVWriter writer = new CSVWriter(sw);
        writer.writeNext(new String[]{"Sprint Report", report.sprintName()});
        writer.writeNext(new String[]{});
        writer.writeNext(new String[]{"Metric", "Value"});
        writer.writeNext(new String[]{"Project", report.projectName()});
        writer.writeNext(new String[]{"Status", report.status()});
        writer.writeNext(new String[]{"Planned Velocity", String.valueOf(report.velocityPlanned())});
        writer.writeNext(new String[]{"Actual Velocity", String.valueOf(report.velocityActual())});
        writer.writeNext(new String[]{"Achievement", String.format("%.1f%%", report.velocityAchievement())});
        writer.writeNext(new String[]{"Total Tasks", String.valueOf(report.totalTasks())});
        writer.writeNext(new String[]{"Completed Tasks", String.valueOf(report.completedTasks())});
        writer.writeNext(new String[]{"Blocked Tasks", String.valueOf(report.blockedTasks())});
        writer.writeNext(new String[]{"Overdue Tasks", String.valueOf(report.overdueTasks())});
        writer.writeNext(new String[]{"Total Story Points", String.valueOf(report.totalStoryPoints())});
        writer.writeNext(new String[]{"Completed Story Points", String.valueOf(report.completedStoryPoints())});
        try {
            writer.close();
        } catch (Exception e) {
            log.warn("Failed to close CSV writer: {}", e.getMessage());
        }
        return sw.toString().getBytes(StandardCharsets.UTF_8);
    }

    private void addSummaryRow(PdfPTable table, String label, String value) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label));
        labelCell.setBorder(PdfPCell.NO_BORDER);
        labelCell.setPadding(4);
        PdfPCell valueCell = new PdfPCell(new Phrase(value));
        valueCell.setBorder(PdfPCell.NO_BORDER);
        valueCell.setPadding(4);
        table.addCell(labelCell);
        table.addCell(valueCell);
    }

    private void addHeaderRow(PdfPTable table, String col1, String col2) {
        Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11);
        PdfPCell c1 = new PdfPCell(new Phrase(col1, boldFont));
        PdfPCell c2 = new PdfPCell(new Phrase(col2, boldFont));
        c1.setPadding(4);
        c2.setPadding(4);
        table.addCell(c1);
        table.addCell(c2);
    }

    private void addDataRow(PdfPTable table, String col1, String col2) {
        PdfPCell c1 = new PdfPCell(new Phrase(col1));
        PdfPCell c2 = new PdfPCell(new Phrase(col2));
        c1.setPadding(4);
        c2.setPadding(4);
        table.addCell(c1);
        table.addCell(c2);
    }
}
