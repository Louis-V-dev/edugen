package fpt.edugen_be.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SettingsRequestDTO {
    
    @NotBlank(message = "Section key không được để trống")
    @Size(max = 100, message = "Section key không được vượt quá 100 ký tự")
    private String sectionKey;

    @NotBlank(message = "Section name không được để trống")
    @Size(max = 200, message = "Section name không được vượt quá 200 ký tự")
    private String sectionName;

    private String contentJson;
}

