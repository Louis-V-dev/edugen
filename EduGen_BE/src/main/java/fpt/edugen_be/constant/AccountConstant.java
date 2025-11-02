package fpt.edugen_be.constant;

public class AccountConstant {

    private AccountConstant() {
        throw new IllegalStateException("Utility class");
    }

    public static final String RESOURCE_PATH = "/accounts";
    public static final String API_BASE_PATH = ApiConstant.API_BASE + RESOURCE_PATH;
}

