package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GrantTokensRequest {

    @NotNull
    @Min(1)
    private Integer tokens;

    private String description;
}










