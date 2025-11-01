package fpt.edugen_be.exception;

public class LockedException extends RuntimeException {
    public LockedException(String message) {
        super(message);
    }
}
