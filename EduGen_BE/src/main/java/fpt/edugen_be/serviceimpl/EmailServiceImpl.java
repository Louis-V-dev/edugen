package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Override
    public void sendOtpEmail(String toEmail, String otp) {
        try {
            if (fromEmail == null || fromEmail.isEmpty()) {
                log.error("Email sender not configured. Please set SPRING_MAIL_USERNAME in .env file");
                log.warn("OTP for {}: {} (Email not configured)", toEmail, otp);
                return;
            }
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Mã OTP đặt lại mật khẩu - EduGen");
            message.setText(String.format(
                "Xin chào,\n\n" +
                "Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản EduGen.\n\n" +
                "Mã OTP của bạn là: %s\n\n" +
                "Mã này có hiệu lực trong 10 phút.\n\n" +
                "Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.\n\n" +
                "Trân trọng,\n" +
                "Đội ngũ EduGen",
                otp
            ));
            
            mailSender.send(message);
            log.info("OTP email sent successfully from {} to: {}", fromEmail, toEmail);
        } catch (Exception e) {
            log.error("Failed to send OTP email to: {}. Error: {}", toEmail, e.getMessage(), e);
            // Log OTP for development if email fails (don't throw exception)
            log.warn("OTP for {}: {} (Development mode - email sending failed. Check email configuration)", toEmail, otp);
        }
    }
}

