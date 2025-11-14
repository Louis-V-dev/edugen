package fpt.edugen_be.service;

public interface EmailService {
    void sendOtpEmail(String toEmail, String otp);
}

