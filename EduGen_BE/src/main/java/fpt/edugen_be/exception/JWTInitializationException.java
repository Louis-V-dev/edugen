package fpt.edugen_be.exception;

public class JWTInitializationException extends RuntimeException {
    public JWTInitializationException(String message) {
        super(message);
    }
}
