package fpt.edugen_be.util;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

public class UtilFunction {

    /**
     * Trả về danh sách các tên (name) của Enum
     * @param enumClass class enum cần lấy giá trị
     * @return danh sách các giá trị enum dạng String
     */
    public static <E extends Enum<E>> List<String> getEnumNames(Class<E> enumClass) {
        return Arrays.stream(enumClass.getEnumConstants())
                .map(Enum::name)
                .collect(Collectors.toList());
    }
}
