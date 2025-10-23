package fpt.edugen_be.config;

import fpt.edugen_be.entity.Account;
import fpt.edugen_be.entity.Role;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.repository.RoleRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class DataSample implements CommandLineRunner {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private RoleRepository roleRepository;

    @Value("${spring.security.user.password}")
    private String adminPassword;

    @Value("${spring.security.user.name}")
    private String adminUsername;


    @Override
    public void run(String... args) {
        addRole();
        addAccount();
    }

    private void addAccount() {
        Role roleAdmin = roleRepository.findByRoleName(RoleEnum.ADMIN.name());

        if(roleAdmin != null) {
            Account account = Account
                    .builder().
                    email("admin@gmail.com")
                    .username(adminUsername)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(roleAdmin)
                    .build();
            if(accountRepository.findByUsername(adminUsername) == null) {
                log.info("Admin account created");
                accountRepository.save(account);
            }
        }

    }

    private void addRole() {
        if(roleRepository.findByRoleName(RoleEnum.ADMIN.name())== null) {
            Role roleAdmin = Role.builder().roleName(RoleEnum.ADMIN.name()).build();
            roleRepository.save(roleAdmin);
        }

        if(roleRepository.findByRoleName(RoleEnum.STUDENT.name()) == null) {
            Role roleStudent = Role.builder().roleName(RoleEnum.STUDENT.name()).build();
            roleRepository.save(roleStudent);
        }

        if(roleRepository.findByRoleName(RoleEnum.TEACHER.name()) == null) {
            Role roleTeacher = Role.builder().roleName(RoleEnum.TEACHER.name()).build();
            roleRepository.save(roleTeacher);
        }
    }


}
