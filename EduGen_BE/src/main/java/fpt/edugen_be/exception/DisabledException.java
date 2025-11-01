package fpt.edugen_be.exception;

public class DisabledException extends RuntimeException {
    public DisabledException(String message) {
        super(message);
    }
}
