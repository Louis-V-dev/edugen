package fpt.edugen_be.controller;

import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = "Quản lý tài khoản", description = "API để quản lý thông tin tài khoản")
@RequestMapping("/api/account")
public class AccountController {

    @GetMapping
    public String testJWT() {
        return "OK";
    }



}
