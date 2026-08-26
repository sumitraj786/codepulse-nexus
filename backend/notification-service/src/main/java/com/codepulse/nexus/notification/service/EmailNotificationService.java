package com.codepulse.nexus.notification.service;

import com.codepulse.nexus.notification.entity.Notification;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;

    @Value("${notification.email.from:notifications@codepulse.io}")
    private String fromAddress;

    @Value("${notification.email.base-url:https://codepulse.io}")
    private String baseUrl;

    public EmailNotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendNotificationEmail(Notification notification, String recipientEmail) {
        try {
            String htmlContent = buildHtmlTemplate(notification.getTitle(), notification.getBody());

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(recipientEmail);
            helper.setSubject(notification.getTitle());
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("Email notification sent to {}: {}", recipientEmail, notification.getTitle());
        } catch (MessagingException e) {
            log.error("Failed to send email notification to {}: {}", recipientEmail, e.getMessage());
        }
    }

    private String buildHtmlTemplate(String title, String body) {
        return """
                <!DOCTYPE html>
                <html>
                <head><meta charset="UTF-8"/></head>
                <body style="font-family: Arial, sans-serif; padding: 24px; background-color: #f4f4f4;">
                    <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden;">
                        <div style="background: #1a73e8; padding: 16px 24px;">
                            <h2 style="color: #ffffff; margin: 0;">CodePulse Nexus</h2>
                        </div>
                        <div style="padding: 24px;">
                            <h3 style="margin-top: 0;">%s</h3>
                            <p style="color: #555555; line-height: 1.6;">%s</p>
                            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 24px 0;"/>
                            <p style="font-size: 12px; color: #999999;">
                                <a href="%s" style="color: #1a73e8;">%s</a>
                            </p>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(title, body != null ? body : "", baseUrl, baseUrl);
    }
}
