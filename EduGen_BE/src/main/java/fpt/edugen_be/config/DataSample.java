package fpt.edugen_be.config;

import fpt.edugen_be.entity.*;
import fpt.edugen_be.enums.CurriculumStatus;
import fpt.edugen_be.enums.AssessmentType;
import fpt.edugen_be.enums.QuestionTypeEnums;
import fpt.edugen_be.enums.QuestionStatus;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.enums.SkillEnums;
import fpt.edugen_be.enums.ClassEnrollmentStatus;
import fpt.edugen_be.repository.*;
import fpt.edugen_be.repository.SettingsRepository;
import fpt.edugen_be.repository.WalletTransactionRepository;
import fpt.edugen_be.service.WalletService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.NoResultException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSample implements CommandLineRunner {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;
    private final GradeRepository gradeRepository;
    private final LevelRepository levelRepository;
    private final LessonRepository lessonRepository;
    private final MatrixRepository matrixRepository;
    private final MatrixDetailRepository matrixDetailRepository;
    private final QuestionRepository questionRepository;
    private final OptionRepository optionRepository;
    private final QuestionOptionRepository questionOptionRepository;
    private final CurriculumRepository curriculumRepository;
    private final CurriculumSemesterRepository curriculumSemesterRepository;
    private final SkillRepository skillRepository;
    private final TopicRepository topicRepository;
    private final SettingsRepository settingsRepository;
    private final WalletService walletService;
    private final PassageRepository passageRepository;
    private final ClassroomRepository classroomRepository;
    private final ClassEnrollmentRepository classEnrollmentRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final LessonPlanRepository lessonPlanRepository;
    
    @PersistenceContext
    private EntityManager entityManager;
    
    private final Random random = new Random();

    @Value("${spring.security.user.password}")
    private String adminPassword;

    @Value("${spring.security.user.name}")
    private String adminUsername;

    @Value("${app.data-sample.enabled:true}")
    private boolean dataSampleEnabled;

    @Override
    public void run(String... args) {
        if (!dataSampleEnabled) {
            log.info("Data sample initialization is disabled");
            return;
        }

        addRole();
        addAccount();
        addSkills();
        addGrades();
        addCurriculums();
        addLevels();
        addTopicsAndLessons();
        addMatrices();
        addMatrixDetails();
        addSamplePassages();
        addSampleQuestions();
//        addSampleLessonPlans();
        addSettings();
        addClassrooms();
        addSampleWalletTransactions();
    }

    private void addAccount() {
        // Tạo tài khoản Admin
        Role roleAdmin = roleRepository.findByRoleName(RoleEnum.ADMIN.name());
        if (roleAdmin != null) {
            if (accountRepository.findByUsername(adminUsername).isEmpty()) {
                Account account = Account
                        .builder()
                        .email("admin@gmail.com")
                        .username(adminUsername)
                        .password(passwordEncoder.encode(adminPassword))
                        .role(roleAdmin)
                        .isDeleted(false)
                        .build();
                accountRepository.save(account);
                log.info("Admin account created: {}", adminUsername);
            } else {
                // Nếu admin account đã tồn tại nhưng bị deleted, restore nó
                Account existingAdmin = accountRepository.findByUsername(adminUsername).orElse(null);
                if (existingAdmin != null && existingAdmin.isDeleted()) {
                    existingAdmin.setDeleted(false);
                    existingAdmin.setPassword(passwordEncoder.encode(adminPassword)); // Update password
                    accountRepository.save(existingAdmin);
                    log.info("Admin account restored: {}", adminUsername);
                }
            }
        }

        // Tạo tài khoản giáo viên mẫu
        Role roleTeacher = roleRepository.findByRoleName(RoleEnum.TEACHER.name());
        if (roleTeacher != null) {
            // Tạo 17 giáo viên (teacher1 đến teacher17)
            for (int i = 1; i <= 17; i++) {
                String username = "teacher" + i;
                String email = "teacher" + i + "@gmail.com";
                
                if (accountRepository.findByUsername(username).isEmpty()) {
                    Account teacher = Account.builder()
                            .email(email)
                            .username(username)
                            .password(passwordEncoder.encode("teacher123"))
                            .role(roleTeacher)
                            .isDeleted(false)
                            .build();
                    Account savedTeacher = accountRepository.save(teacher);
                    try {
                        walletService.initializeWallet(savedTeacher.getId());
                    } catch (Exception e) {
                        log.error("Failed to initialize wallet for {}: {}", username, e.getMessage());
                    }
                    log.info("Teacher account created: {}", username);
                } else {
                    // Nếu account đã tồn tại nhưng bị deleted, restore nó
                    Account existingTeacher = accountRepository.findByUsername(username).orElse(null);
                    if (existingTeacher != null && existingTeacher.isDeleted()) {
                        existingTeacher.setDeleted(false);
                        existingTeacher.setPassword(passwordEncoder.encode("teacher123")); // Update password
                        accountRepository.save(existingTeacher);
                        log.info("Teacher account restored: {}", username);
                    } else if (existingTeacher != null && !existingTeacher.isDeleted()) {
                        // Nếu account tồn tại và không bị deleted, vẫn update password để đảm bảo đúng
                        existingTeacher.setPassword(passwordEncoder.encode("teacher123"));
                        accountRepository.save(existingTeacher);
                        log.info("Teacher account password updated: {}", username);
                    }
                }
            }
        }

        // Tạo tài khoản học sinh mẫu
        Role roleStudent = roleRepository.findByRoleName(RoleEnum.STUDENT.name());
        if (roleStudent != null) {
            // Tạo 315 học sinh (student1 đến student315) - đủ cho 21 lớp * 15 học sinh
            for (int i = 1; i <= 315; i++) {
                String username = "student" + i;
                String email = "student" + i + "@gmail.com";
                
                if (accountRepository.findByUsername(username).isEmpty()) {
                    Account student = Account.builder()
                            .email(email)
                            .username(username)
                            .password(passwordEncoder.encode("student123"))
                            .role(roleStudent)
                            .isDeleted(false)
                            .build();
                    accountRepository.save(student);
                    log.info("Student account created: {}", username);
                } else {
                    // Nếu account đã tồn tại nhưng bị deleted, restore nó
                    Account existingStudent = accountRepository.findByUsername(username).orElse(null);
                    if (existingStudent != null && existingStudent.isDeleted()) {
                        existingStudent.setDeleted(false);
                        existingStudent.setPassword(passwordEncoder.encode("student123")); // Update password
                        accountRepository.save(existingStudent);
                        log.info("Student account restored: {}", username);
                    } else if (existingStudent != null && !existingStudent.isDeleted()) {
                        // Nếu account tồn tại và không bị deleted, vẫn update password để đảm bảo đúng
                        existingStudent.setPassword(passwordEncoder.encode("student123"));
                        accountRepository.save(existingStudent);
                        log.info("Student account password updated: {}", username);
                    }
                }
            }
        }

    }
    private void addSettings() {
        // Header
        settingsRepository.findBySectionKey("header").ifPresentOrElse(existing -> {
            if (existing.isDeleted()) {
                existing.setDeleted(false);
                settingsRepository.save(existing);
                log.info("Restored deleted settings: header");
            }
        }, () -> {
            Settings header = Settings.builder()
                    .sectionKey("header")
                    .sectionName("Header")
                    .contentJson("""
                        {
                          "logoText": "EduGen",
                          "logoUrl": null,
                          "navLinks": [
                            { "text": "Trang chủ", "url": "/" },
                            { "text": "Dashboard", "url": "/dashboard" },
                            { "text": "Lớp học của tôi", "url": "/my-courses" },
                            { "text": "Tất cả lớp học", "url": "/courses" }
                          ]
                        }
                        """.trim())
                    .build();
            settingsRepository.save(header);
            log.info("Seeded settings: header");
        });

        // Footer
        settingsRepository.findBySectionKey("footer").ifPresentOrElse(existing -> {
            if (existing.isDeleted()) {
                existing.setDeleted(false);
                settingsRepository.save(existing);
                log.info("Restored deleted settings: footer");
            }
        }, () -> {
            Settings footer = Settings.builder()
                    .sectionKey("footer")
                    .sectionName("Footer")
                    .contentJson("""
                        {
                          "description": "Nền tảng hỗ trợ giáo viên tạo giáo án và câu hỏi luyện tập.",
                          "contact": {
                            "email": "support@edugen.vn",
                            "phone": "+84 123 456 789",
                            "address": "Hà Nội, Việt Nam"
                          },
                          "quickLinks": [
                            { "text": "Giáo án", "url": "/lesson-plans" },
                            { "text": "Câu hỏi", "url": "/questions" },
                            { "text": "Tài liệu", "url": "/resources" },
                            { "text": "Trợ giúp", "url": "/help" }
                          ],
                          "socials": []
                        }
                        """.trim())
                    .build();
            settingsRepository.save(footer);
            log.info("Seeded settings: footer");
        });

        // Hero
        settingsRepository.findBySectionKey("hero").ifPresentOrElse(existing -> {}, () -> {
            Settings hero = Settings.builder()
                    .sectionKey("hero")
                    .sectionName("Hero Section")
                    .contentJson("""
                        {
                          "title": "Tạo giáo án và câu hỏi nhanh chóng với AI",
                          "subtitle": "Tiết kiệm thời gian, nâng cao chất lượng giảng dạy.",
                          "description": "Tạo giáo án thông minh, quản lý câu hỏi luyện tập và nâng cao chất lượng giảng dạy với công nghệ AI tiên tiến.",
                          "primaryButtonText": "Bắt đầu miễn phí",
                          "primaryButtonUrl": "/register",
                          "secondaryButtonText": "Xem demo",
                          "secondaryButtonUrl": "/demo"
                        }
                        """.trim())
                    .build();
            settingsRepository.save(hero);
            log.info("Seeded settings: hero");
        });

        // Features
        settingsRepository.findBySectionKey("features").ifPresentOrElse(existing -> {}, () -> {
            Settings features = Settings.builder()
                    .sectionKey("features")
                    .sectionName("Features Section")
                    .contentJson("""
                        {
                          "sectionTitle": "Tính năng nổi bật",
                          "sectionDescription": "Các công cụ mạnh mẽ giúp giáo viên tạo giáo án và quản lý lớp học hiệu quả",
                          "features": [
                            { "icon": "FileText", "title": "Sinh đề bằng AI", "description": "Tạo nhanh bộ câu hỏi theo ma trận." },
                            { "icon": "HelpCircle", "title": "Quản lý giáo án", "description": "Tổ chức, sắp xếp nội dung giảng dạy." },
                            { "icon": "Users", "title": "Ngân hàng câu hỏi", "description": "Lưu trữ và tái sử dụng hiệu quả." },
                            { "icon": "Clock", "title": "Tiết kiệm thời gian", "description": "Tự động hóa tác vụ lặp lại." }
                          ]
                        }
                        """.trim())
                    .build();
            settingsRepository.save(features);
            log.info("Seeded settings: features");
        });

        // Stats
        settingsRepository.findBySectionKey("stats").ifPresentOrElse(existing -> {}, () -> {
            Settings stats = Settings.builder()
                    .sectionKey("stats")
                    .sectionName("Stats Section")
                    .contentJson("""
                        [
                          { "number": "1,200+", "label": "Giáo viên sử dụng" },
                          { "number": "50,000+", "label": "Câu hỏi đã tạo" },
                          { "number": "80+", "label": "Trường học" },
                          { "number": "95%", "label": "Độ hài lòng" }
                        ]
                        """.trim())
                    .build();
            settingsRepository.save(stats);
            log.info("Seeded settings: stats");
        });

        // Testimonials
        settingsRepository.findBySectionKey("testimonials").ifPresentOrElse(existing -> {}, () -> {
            Settings testimonials = Settings.builder()
                    .sectionKey("testimonials")
                    .sectionName("Testimonials Section")
                    .contentJson("""
                        [
                          { "name": "Cô Nguyễn Thị Lan", "role": "Giáo viên Văn - THPT Lê Quý Đôn", "content": "EduGen giúp tôi tiết kiệm rất nhiều thời gian trong việc soạn giáo án. Giao diện thân thiện và dễ sử dụng.", "rating": 5 },
                          { "name": "Thầy Trần Văn Minh", "role": "Giáo viên Văn - THCS Nguyễn Du", "content": "Ngân hàng câu hỏi rất phong phú, giúp tôi có nhiều lựa chọn để tạo bài kiểm tra cho học sinh.", "rating": 5 }
                        ]
                        """.trim())
                    .build();
            settingsRepository.save(testimonials);
            log.info("Seeded settings: testimonials");
        });

        // CTA
        settingsRepository.findBySectionKey("cta").ifPresentOrElse(existing -> {}, () -> {
            Settings cta = Settings.builder()
                    .sectionKey("cta")
                    .sectionName("CTA Section")
                    .contentJson("""
                        {
                          "title": "Sẵn sàng bắt đầu?",
                          "description": "Tham gia cùng hàng trăm giáo viên đang sử dụng EduGen để nâng cao chất lượng giảng dạy",
                          "primaryButtonText": "Đăng ký ngay",
                          "primaryButtonUrl": "/register",
                          "secondaryButtonText": "Liên hệ tư vấn",
                          "secondaryButtonUrl": "/contact"
                        }
                        """.trim())
                    .build();
            settingsRepository.save(cta);
            log.info("Seeded settings: cta");
        });
    }

    private void addRole() {
        if (roleRepository.findByRoleName(RoleEnum.ADMIN.name()) == null) {
            Role roleAdmin = Role.builder().roleName(RoleEnum.ADMIN.name()).build();
            roleRepository.save(roleAdmin);
        }
        if (roleRepository.findByRoleName(RoleEnum.STUDENT.name()) == null) {
            Role roleStudent = Role.builder().roleName(RoleEnum.STUDENT.name()).build();
            roleRepository.save(roleStudent);
        }
        if (roleRepository.findByRoleName(RoleEnum.TEACHER.name()) == null) {
            Role roleTeacher = Role.builder().roleName(RoleEnum.TEACHER.name()).build();
            roleRepository.save(roleTeacher);
        }
    }

    private void addSkills() {
        if (skillRepository.count() == 0) {
            log.info("Initializing Skills data...");

            Skill reading = Skill.builder()
                    .name(SkillEnums.READING.name())
                    .displayName("Đọc")
                    .displayOrder(1)
                    .build();
            reading.setDeleted(false);
            reading.setActive(true);

            Skill writing = Skill.builder()
                    .name(SkillEnums.WRITING.name())
                    .displayName("Viết")
                    .displayOrder(2)
                    .build();
            writing.setDeleted(false);
            writing.setActive(true);

            skillRepository.save(reading);
            skillRepository.save(writing);

            log.info("Skills data initialized successfully!");
        }
    }

    private void addGrades() {
        if (gradeRepository.count() == 0) {
            Grade grade6 = Grade.builder()
                    .gradeName("Lớp 6")
                    .gradeLevel(6)
                    .curriculumType("Cơ bản")
                    .description("Khối lớp 6 - Chương trình giáo dục phổ thông")
                    .status("active")
                    .build();
            
            Grade grade7 = Grade.builder()
                    .gradeName("Lớp 7")
                    .gradeLevel(7)
                    .curriculumType("Cơ bản")
                    .description("Khối lớp 7 - Chương trình giáo dục phổ thông")
                    .status("active")
                    .build();
            
            Grade grade8 = Grade.builder()
                    .gradeName("Lớp 8")
                    .gradeLevel(8)
                    .curriculumType("Cơ bản")
                    .description("Khối lớp 8 - Chương trình giáo dục phổ thông")
                    .status("active")
                    .build();
            
            Grade grade9 = Grade.builder()
                    .gradeName("Lớp 9")
                    .gradeLevel(9)
                    .curriculumType("Cơ bản")
                    .description("Khối lớp 9 - Chương trình giáo dục phổ thông")
                    .status("active")
                    .build();
            
            Grade grade10 = Grade.builder()
                    .gradeName("Lớp 10")
                    .gradeLevel(10)
                    .curriculumType("Cơ bản")
                    .description("Khối lớp 10 - Chương trình giáo dục phổ thông")
                    .status("active")
                    .build();
            
            Grade grade11 = Grade.builder()
                    .gradeName("Lớp 11")
                    .gradeLevel(11)
                    .curriculumType("Nâng cao")
                    .description("Khối lớp 11 - Chương trình giáo dục phổ thông nâng cao")
                    .status("active")
                    .build();
            
            Grade grade12 = Grade.builder()
                    .gradeName("Lớp 12")
                    .gradeLevel(12)
                    .curriculumType("Nâng cao")
                    .description("Khối lớp 12 - Chương trình giáo dục phổ thông nâng cao")
                    .status("active")
                    .build();

            gradeRepository.save(grade6);
            gradeRepository.save(grade7);
            gradeRepository.save(grade8);
            gradeRepository.save(grade9);
            gradeRepository.save(grade10);
            gradeRepository.save(grade11);
            gradeRepository.save(grade12);
        }
    }

    @Transactional
    private void addCurriculums() {
        if (curriculumRepository.count() == 0) {
            // Tạo curriculum mặc định cho mỗi grade
            for (Grade grade : gradeRepository.findAll()) {
                Curriculum curriculum = Curriculum.builder()
                        .grade(grade)
                        .curriculumName("Giáo trình Ngữ Văn " + grade.getGradeName())
                        .curriculumCode("NV" + grade.getGradeLevel() + "-2024")
                        .academicYear("2024-2025")
                        .description("Giáo trình mặc định cho " + grade.getGradeName())
                        .status(CurriculumStatus.ACTIVE)
                        .build();
                curriculum.setDeleted(false);
                curriculum.setActive(true);
                Curriculum savedCurriculum = curriculumRepository.save(curriculum);

                // Tạo 2 học kỳ cho mỗi curriculum
                CurriculumSemester semester1 = CurriculumSemester.builder()
                        .curriculum(savedCurriculum)
                        .semesterNumber(1)
                        .semesterName("Học kỳ 1")
                        .startDate(LocalDate.of(2024, 9, 5))
                        .endDate(LocalDate.of(2025, 1, 15))
                        .totalPeriods(50)
                        .build();
                semester1.setDeleted(false);
                semester1.setActive(true);

                CurriculumSemester semester2 = CurriculumSemester.builder()
                        .curriculum(savedCurriculum)
                        .semesterNumber(2)
                        .semesterName("Học kỳ 2")
                        .startDate(LocalDate.of(2025, 1, 20))
                        .endDate(LocalDate.of(2025, 5, 30))
                        .totalPeriods(60)
                        .build();
                semester2.setDeleted(false);
                semester2.setActive(true);

                curriculumSemesterRepository.save(semester1);
                curriculumSemesterRepository.save(semester2);
            }
            log.info("Curriculums and semesters created for all grades");
        }
    }

    private void addLevels() {
        if (levelRepository.count() == 0) {
            Level nhanBiet = Level.builder()
                    .name("Nhận biết")
                    .displayOrder(1)
                    .build();
            nhanBiet.setDeleted(false);
            nhanBiet.setActive(true);
            
            Level thongHieu = Level.builder()
                    .name("Thông hiểu")
                    .displayOrder(2)
                    .build();
            thongHieu.setDeleted(false);
            thongHieu.setActive(true);
            
            Level vanDung = Level.builder()
                    .name("Vận dụng")
                    .displayOrder(3)
                    .build();
            vanDung.setDeleted(false);
            vanDung.setActive(true);
            
            Level vanDungCao = Level.builder()
                    .name("Vận dụng cao")
                    .displayOrder(4)
                    .build();
            vanDungCao.setDeleted(false);
            vanDungCao.setActive(true);

            levelRepository.save(nhanBiet);
            levelRepository.save(thongHieu);
            levelRepository.save(vanDung);
            levelRepository.save(vanDungCao);
        }
    }

    private void addTopicsAndLessons() {
        if (topicRepository.count() == 0) {
            log.info("Initializing Topics and Lessons...");

            // Tạo Topics và Lessons chi tiết cho tất cả các lớp theo sách giáo khoa
            createTopicsAndLessonsForGrade6();
            createTopicsAndLessonsForGrade7();
            createTopicsAndLessonsForGrade8();
            createTopicsAndLessonsForGrade9();
            createTopicsAndLessonsForGrade10();
            createTopicsAndLessonsForGrade11();
            createTopicsAndLessonsForGrade12();
        }
    }

    private void createTopicsAndLessonsForGrade6() {
        Grade grade6 = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals("Lớp 6"))
                .findFirst()
                .orElse(null);

        if (grade6 == null) {
            log.warn("Grade 6 not found");
            return;
        }

        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade6.getGradeId())
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade 6");
            return;
        }

        CurriculumSemester semester1 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                .orElse(null);

        CurriculumSemester semester2 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                .orElse(null);

        if (semester1 == null || semester2 == null) {
            log.warn("Semesters not found for grade 6");
            return;
        }

        // HỌC KỲ 1 - Lớp 6
        createTopicWithLessons(grade6, semester1, 1, "Tạo dựng thế giới", 12,
                new String[][] {
                    {"Thạch Sanh (Truyện cổ tích Việt Nam)", ""},
                    {"Sọ Dừa (Truyện cổ tích Việt Nam)", ""},
                    {"Tấm Cám (Truyện cổ tích Việt Nam)", ""},
                    {"Kể lại truyện cổ tích", ""},
                    {"Giới thiệu một truyện cổ tích", ""}
                });

        createTopicWithLessons(grade6, semester1, 2, "Bạn học trò", 10,
                new String[][] {
                    {"Những ngày thơ ấu (Nguyễn Hồng)", ""},
                    {"Buổi học cuối cùng (An-phông-xơ Đô-đê)", ""},
                    {"Cô bé bán diêm (An-đec-xen)", ""},
                    {"Tả một người bạn thân", ""},
                    {"Kể về kỷ niệm học đường", ""}
                });

        createTopicWithLessons(grade6, semester1, 3, "Quê hương, đất nước", 12,
                new String[][] {
                    {"Quê hương (Tế Hanh)", ""},
                    {"Bài thơ về tiểu đội xe không kính (Phạm Tiến Duật)", ""},
                    {"Nói với con (Y Phương)", ""},
                    {"Tả cảnh quê hương", ""},
                    {"Kể về quê hương mình", ""}
                });

        // HỌC KỲ 2 - Lớp 6
        createTopicWithLessons(grade6, semester2, 4, "Tình thương yêu", 10,
                new String[][] {
                    {"Mẹ (Trần Đăng Khoa)", ""},
                    {"Vào phủ chúa Trịnh (Truyện Kiều - Nguyễn Du)", ""},
                    {"Tình mẫu tử thiêng liêng (Trần Đăng Khoa)", ""},
                    {"Viết về người thân", ""},
                    {"Kể chuyện cảm động về tình thương", ""}
                });

        createTopicWithLessons(grade6, semester2, 5, "Vẻ đẹp thiên nhiên", 12,
                new String[][] {
                    {"Mùa xuân nho nhỏ (Thanh Hải)", ""},
                    {"Tiếng hát con tàu (Che Lan Viên)", ""},
                    {"Cảnh núi rừng Tây Bắc (Nguyễn Trung Thành)", ""},
                    {"Miêu tả cảnh thiên nhiên", ""},
                    {"Giới thiệu cảnh đẹp quê hương", ""}
                });

        createTopicWithLessons(grade6, semester2, 6, "Làm quen văn bản thông tin", 8,
                new String[][] {
                    {"Rừng xà nu (Nguyễn Trung Thành)", ""},
                    {"Giới thiệu sách hay", ""},
                    {"Viết đoạn văn giới thiệu", ""},
                    {"Thuyết trình về một chủ đề", ""}
                });

        log.info("Topics and Lessons created for Grade 6");
    }

    private void createTopicsAndLessonsForGrade7() {
        Grade grade7 = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals("Lớp 7"))
                .findFirst()
                .orElse(null);

        if (grade7 == null) {
            log.warn("Grade 7 not found");
            return;
        }

        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade7.getGradeId())
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade 7");
            return;
        }

        CurriculumSemester semester1 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                .orElse(null);

        CurriculumSemester semester2 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                .orElse(null);

        if (semester1 == null || semester2 == null) {
            log.warn("Semesters not found for grade 7");
            return;
        }

        // HỌC KỲ 1 - Lớp 7
        createTopicWithLessons(grade7, semester1, 1, "Kể chuyện về người", 12,
                new String[][] {
                    {"Bài học đường đời đầu tiên (Tô Hoài)", ""},
                    {"Ông già và biển cả (Ác-nét Hem-min-guây)", ""},
                    {"Tôi đi học (Thanh Tịnh)", ""},
                    {"Viết văn tự sự kể về người", ""},
                    {"Kể chuyện về người thân", ""}
                });

        createTopicWithLessons(grade7, semester1, 2, "Vẻ đẹp của truyền thống", 10,
                new String[][] {
                    {"Ông đồ (Vũ Đình Liên)", ""},
                    {"Quê nội (Hoàng Trung Thông)", ""},
                    {"Câu cá mùa thu (Nguyễn Khuyến)", ""},
                    {"Tả phong tục làng quê", ""},
                    {"Giới thiệu phong tục địa phương", ""}
                });

        createTopicWithLessons(grade7, semester1, 3, "Những bài học làm người", 12,
                new String[][] {
                    {"Tinh thần yêu nước của nhân dân ta (Hồ Chí Minh)", ""},
                    {"Đức tính giản dị (Phạm Văn Đồng)", ""},
                    {"Thầy thuốc (Anton Sê-khốp)", ""},
                    {"Viết văn nghị luận đơn giản", ""},
                    {"Nói về bài học đạo đức", ""}
                });

        // HỌC KỲ 2 - Lớp 7
        createTopicWithLessons(grade7, semester2, 4, "Nét đẹp văn chương", 10,
                new String[][] {
                    {"Ánh trăng (Nguyễn Duy)", ""},
                    {"Chuyện người con gái Nam Xương (Nguyễn Dữ)", ""},
                    {"Thương nhớ mười hai (Nữ thi sĩ Đoàn Thị Điểm)", ""},
                    {"Viết bài thơ ngắn", ""},
                    {"Đọc diễn cảm bài thơ", ""}
                });

        createTopicWithLessons(grade7, semester2, 5, "Truyện kể và bài học", 12,
                new String[][] {
                    {"Ba người thầy của tôi (Lý Tự Trọng)", ""},
                    {"Chí Phèo (Nam Cao)", ""},
                    {"Rừng xà nu (Nguyễn Trung Thành)", ""},
                    {"Kể lại truyện ngắn", ""},
                    {"Thảo luận về nhân vật truyện", ""}
                });

        createTopicWithLessons(grade7, semester2, 6, "Văn bản thuyết minh", 8,
                new String[][] {
                    {"Vẻ đẹp của văn hóa Việt Nam", ""},
                    {"Phong tục tết cổ truyền", ""},
                    {"Viết bài thuyết minh", ""},
                    {"Thuyết trình giới thiệu", ""}
                });

        log.info("Topics and Lessons created for Grade 7");
    }

    private void createTopicsAndLessonsForGrade8() {
        Grade grade8 = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals("Lớp 8"))
                .findFirst()
                .orElse(null);

        if (grade8 == null) {
            log.warn("Grade 8 not found");
            return;
        }

        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade8.getGradeId())
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade 8");
            return;
        }

        CurriculumSemester semester1 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                .orElse(null);

        CurriculumSemester semester2 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                .orElse(null);

        if (semester1 == null || semester2 == null) {
            log.warn("Semesters not found for grade 8");
            return;
        }

        // HỌC KỲ 1 - Lớp 8
        createTopicWithLessons(grade8, semester1, 1, "Đất nước", 12,
                new String[][] {
                    {"Đất nước (Nguyễn Khoa Điềm)", ""},
                    {"Việt Bắc (Tố Hữu)", ""},
                    {"Sóng (Xuân Quỳnh)", ""},
                    {"Viết bài văn biểu cảm về đất nước", ""},
                    {"Nói về tình yêu quê hương", ""}
                });

        createTopicWithLessons(grade8, semester1, 2, "Thấm nhuần lời dạy Bác", 10,
                new String[][] {
                    {"Sức mạnh của lòng yêu nước (Hồ Chí Minh)", ""},
                    {"Lời kêu gọi toàn quốc kháng chiến (Hồ Chí Minh)", ""},
                    {"Tuyên ngôn Độc lập (Hồ Chí Minh)", ""},
                    {"Viết bài văn nghị luận về lời dạy của Bác", ""},
                    {"Thảo luận về tư tưởng Hồ Chí Minh", ""}
                });

        createTopicWithLessons(grade8, semester1, 3, "Nhân vật và cách nhìn về cuộc sống", 12,
                new String[][] {
                    {"Hai đứa trẻ (Thạch Lam)", ""},
                    {"Những đứa con trong gia đình (Nguyễn Thi)", ""},
                    {"Chiếc lá cuối cùng (Ô Hen-ri)", ""},
                    {"Viết văn nghị luận văn học", ""},
                    {"Phân tích nhân vật văn học", ""}
                });

        // HỌC KỲ 2 - Lớp 8
        createTopicWithLessons(grade8, semester2, 4, "Bức tranh lịch sử - văn hóa - con người", 10,
                new String[][] {
                    {"Đại cáo bình Ngô (Nguyễn Trãi)", ""},
                    {"Thuật hoài (Nguyễn Trãi)", ""},
                    {"Hịch tướng sĩ (Trần Quốc Tuấn)", ""},
                    {"Viết bài văn bàn về giá trị lịch sử", ""},
                    {"Thuyết trình về di sản văn hóa", ""}
                });

        createTopicWithLessons(grade8, semester2, 5, "Tản văn và truyện ngắn", 12,
                new String[][] {
                    {"Tràng giang (Huy Cận)", ""},
                    {"Người lái đò sông Đà (Nguyễn Tuân)", ""},
                    {"Vợ nhặt (Kim Lân)", ""},
                    {"Viết bài văn phân tích tác phẩm", ""},
                    {"Đọc diễn cảm đoạn văn", ""}
                });

        createTopicWithLessons(grade8, semester2, 6, "Kịch văn", 8,
                new String[][] {
                    {"Cô bé bán diêm (kịch) (Đoàn Hoàng Giang)", ""},
                    {"Dế Mèn phiêu lưu ký (kịch)", ""},
                    {"Viết kịch bản ngắn", ""},
                    {"Đóng vai và thảo luận", ""}
                });

        log.info("Topics and Lessons created for Grade 8");
    }

    private void createTopicsAndLessonsForGrade9() {
        Grade grade9 = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals("Lớp 9"))
                .findFirst()
                .orElse(null);

        if (grade9 == null) {
            log.warn("Grade 9 not found");
            return;
        }

        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade9.getGradeId())
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade 9");
            return;
        }

        CurriculumSemester semester1 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                .orElse(null);

        CurriculumSemester semester2 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                .orElse(null);

        if (semester1 == null || semester2 == null) {
            log.warn("Semesters not found for grade 9");
            return;
        }

        // HỌC KỲ 1 - Lớp 9
        createTopicWithLessons(grade9, semester1, 1, "Tự hào về truyền thống dân tộc", 12,
                new String[][] {
                    {"Đất Việt (Nguyễn Khoa Điềm)", ""},
                    {"Đồng chí (Chính Hữu)", ""},
                    {"Tây Tiến (Quang Dũng)", ""},
                    {"Viết bài văn nghị luận về truyền thống", ""},
                    {"Thảo luận về giá trị truyền thống", ""}
                });

        createTopicWithLessons(grade9, semester1, 2, "Nghệ thuật kể chuyện", 10,
                new String[][] {
                    {"Làng (Kim Lân)", ""},
                    {"Rừng xà nu (Nguyễn Trung Thành)", ""},
                    {"Chiếc lược ngà (Nguyễn Quang Sáng)", ""},
                    {"Viết bài văn phân tích nghệ thuật truyện", ""},
                    {"Thuyết trình về tác phẩm văn học", ""}
                });

        createTopicWithLessons(grade9, semester1, 3, "Truyện Kiều - đỉnh cao văn học Việt Nam", 15,
                new String[][] {
                    {"Đoạn trường tân thanh (Truyện Kiều)", ""},
                    {"Kiều ở lầu Ngưng Bích (Truyện Kiều)", ""},
                    {"Kiều đến Lĩnh Nam (Truyện Kiều)", ""},
                    {"Đoạn kết Truyện Kiều", ""},
                    {"Viết bài văn nghị luận về Truyện Kiều", ""},
                    {"Thảo luận về giá trị nhân văn Truyện Kiều", ""}
                });

        // HỌC KỲ 2 - Lớp 9
        createTopicWithLessons(grade9, semester2, 4, "Thơ văn hiện thực", 10,
                new String[][] {
                    {"Sóng (Xuân Quỳnh)", ""},
                    {"Đoàn thuyền đánh cá (Huy Cận)", ""},
                    {"Người lái đò sông Đà (Nguyễn Tuân)", ""},
                    {"Viết bài văn cảm nhận về tác phẩm", ""},
                    {"Đọc diễn cảm thơ văn", ""}
                });

        createTopicWithLessons(grade9, semester2, 5, "Văn học hiện đại", 12,
                new String[][] {
                    {"Tức cảnh Pác Bó (Hồ Chí Minh)", ""},
                    {"Việt Bắc (Tố Hữu)", ""},
                    {"Hồn Trương Ba, da hàng thịt (Lưu Quang Vũ)", ""},
                    {"Viết bài văn phê bình văn học", ""},
                    {"Tranh luận về vấn đề văn học", ""}
                });

        createTopicWithLessons(grade9, semester2, 6, "Nhân - nghĩa - trí - dũng", 10,
                new String[][] {
                    {"Thuật hoài (Nguyễn Trãi)", ""},
                    {"Đại cáo bình Ngô (Nguyễn Trãi)", ""},
                    {"Bình Ngô đại cáo (Nguyễn Trãi)", ""},
                    {"Viết bài văn về giá trị truyền thống", ""},
                    {"Thuyết trình về tư tưởng Nguyễn Trãi", ""}
                });

        log.info("Topics and Lessons created for Grade 9");
    }

    private void createTopicsAndLessonsForGrade10() {
        Grade grade10 = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals("Lớp 10"))
                .findFirst()
                .orElse(null);

        if (grade10 == null) {
            log.warn("Grade 10 not found");
            return;
        }

        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade10.getGradeId())
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade 10");
            return;
        }

        CurriculumSemester semester1 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                .orElse(null);

        CurriculumSemester semester2 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                .orElse(null);

        if (semester1 == null || semester2 == null) {
            log.warn("Semesters not found for grade 10");
            return;
        }

        // HỌC KỲ 1 - 4 Topics
        createTopicWithLessons(grade10, semester1, 1, "Tạo lập thế giới (Thần thoại)", 10,
                new String[][] {
                    {"Thần Trụ Trời", "(Thần thoại Việt Nam)"},
                    {"Prô – mê – tê và loài người", "(Thần thoại Hy Lạp)"},
                    {"Đi san mất đất", "(Truyện của người Lô Lô)"},
                    {"Cuộc tu bổ lại các giống vật", "(Thần thoại Việt Nam)"}
                });

        createTopicWithLessons(grade10, semester1, 2, "Sống cùng kỉ tíc của cộng đồng (Sử thi)", 8,
                new String[][] {
                    {"Đám Sán chiến thắng Mtao Mxây", "(Sử thi Ê – đê)"},
                    {"Gặp Ka – rip và Xi – la", "(Sử thi Hy Lạp)"},
                    {"Ngôi nhà truyền thống của người Ê – đê", ""},
                    {"Đám sán đi chính phục nữ thần Mặt Trời", "(Sử thi Ê – đê)"}
                });

        createTopicWithLessons(grade10, semester1, 3, "Giao cảm với thiên nhiên (Thơ)", 10,
                new String[][] {
                    {"Hương sơn phương cảnh", "(Chu Mạnh Trinh)"},
                    {"Thơ Nguyễn", "(Xuân Diệu)"},
                    {"Lời mã năm xưa", "(Trần Bảo Định)"},
                    {"Nắng đà hạnh rơi", "(Vũ Quần Phương)"}
                });

        createTopicWithLessons(grade10, semester1, 4, "Những di sản văn hóa (Văn bản thông tin)", 8,
                new String[][] {
                    {"Tranh Đông Hồ – nét tinh hoa của văn hóa dân gian Việt Nam", ""},
                    {"Nhà hát Cải lương Trần Hữu Trang", ""},
                    {"Thêm một bản dịch \\\"Truyện Kiều\\\" sang tiếng Nhật", ""},
                    {"Li ngựa ở ở hai vùng đất", "(Phạm Ngọc Cảnh)"}
                });

        // HỌC KỲ 2 - 4 Topics
        createTopicWithLessons(grade10, semester2, 5, "Nghệ thuật truyện thống (Chèo/tuồng)", 10,
                new String[][] {
                    {"Thị Mầu lên chùa", "(chèo cổ)"},
                    {"Huyện Tria xứr án", "(tuồng đỗ)"},
                    {"Dặn ghi – ta phim lòm trong dân nhạc cải lương", ""},
                    {"Xã trưởng – Mẹ Đợp", "(chèo cổ)"}
                });

        createTopicWithLessons(grade10, semester2, 6, "Nâng niu kỉ niệm (Thơ)", 8,
                new String[][] {
                    {"Chiếc lá đầu tiên", "(Hoàng Nhuận Cầm)"},
                    {"Tây Tiến", "(Quang Dũng)"},
                    {"Dưới bóng hoàng lan", "(Thạch Lam)"},
                    {"Sóng mới", "(Lưu Trọng Lư)"}
                });

        createTopicWithLessons(grade10, semester2, 7, "Anh hùng và nghệ sĩ (Văn bản nghị luận – Tác giả Nguyễn Trãi)", 12,
                new String[][] {
                    {"Bình Ngô đại cáo", "(Nguyễn Trãi)"},
                    {"Thư lai dự Vương Thông", "(Nguyễn Trãi)"},
                    {"Báo kinh cảnh giới – bài 43", "(Nguyễn Trãi)"},
                    {"Đục Thúy sơn", "(Nguyễn Trãi)"},
                    {"Nguyễn Trãi – nhà ngoại giao, nhà hiền triết, nhà thơ", "(A-ma-du)"}
                });

        createTopicWithLessons(grade10, semester2, 8, "Đất nước và con người (Truyện)", 10,
                new String[][] {
                    {"Viết văn bản nghị luận phân tích, đánh giá một truyện kể", ""},
                    {"Viết văn bản nghị luận phân tích nội dung và nghệ thuật của một tác phẩm tự sự hoặc tác phẩm kịch", ""}
                });

        createTopicWithLessons(grade10, semester2, 9, "Đời sống học đường hiện đại (Văn bản thông tin)", 8,
                new String[][] {
                    {"Nhận diện và ứng phó với bắt nạt học đường", "(Văn bản thông tin)"},
                    {"Ứng xử văn minh trên mạng xã hội", "(Bài đọc thực tế)"},
                    {"Cân bằng cảm xúc tuổi vị thành niên", "(Chuyên đề trải nghiệm)"},
                    {"Viết nhật kí phản hồi về một vấn đề học đường", ""}
                });

        log.info("Topics and Lessons created for Grade 10");
    }

    private void createTopicsAndLessonsForGrade11() {
        Grade grade11 = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals("Lớp 11"))
                .findFirst()
                .orElse(null);

        if (grade11 == null) {
            log.warn("Grade 11 not found");
            return;
        }

        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade11.getGradeId())
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade 11");
            return;
        }

        CurriculumSemester semester1 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                .orElse(null);

        CurriculumSemester semester2 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                .orElse(null);

        if (semester1 == null || semester2 == null) {
            log.warn("Semesters not found for grade 11");
            return;
        }

        // HỌC KỲ 1 - Lớp 11
        // Bài 1: THÔNG ĐIỆP TỪ THIÊN NHIÊN (TUỲ BÚT, TẢN VĂN)
        createTopicWithLessons(grade11, semester1, 1, "Thông điệp từ thiên nhiên (Tùy bút, tản văn)", 15,
                new String[][] {
                    {"Ai đã đặt tên cho dòng sông? (Hoàng Phủ Ngọc Tường)", ""},
                    {"Cái lá (Đỗ Phấn)", ""},
                    {"Chiều xuân (Anh Thơ)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Trăng sáng trên đầm sen (Chu Tự Thanh)", ""},
                    {"Viết văn bản thuyết minh có lồng ghép một hay nhiều yếu tố như miêu tả, tự sự, biểu cảm, nghị luận", ""},
                    {"Giới thiệu một tác phẩm văn học hoặc một tác phẩm nghệ thuật theo lựa chọn cá nhân", ""}
                });

        // Bài 2: HÀNH TRANG VÀO TƯƠNG LAI (VĂN BẢN NGHỊ LUẬN)
        createTopicWithLessons(grade11, semester1, 2, "Hành trang vào tương lai (Văn bản nghị luận)", 15,
                new String[][] {
                    {"Một cây bút và một quyển sách có thể thay đổi thế giới (Ma-la-la Diu-sa-phdai)", ""},
                    {"Người trẻ và những hành trang vào thế kỉ XXI (Đỗ Thị Ngọc Quyên, Nguyễn Đức Dũng)", ""},
                    {"Công nghệ AI của hiện tại và tương lai", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Hình tượng con người chinh phục thế giới trong 'Ông già và biển cả' (Lê Lưu Oanh)", ""},
                    {"Viết văn bản nghị luận về một vấn đề xã hội", ""},
                    {"Trình bày ý kiến đánh giá, bình luận về một vấn đề xã hội", ""}
                });

        // Bài 3: KHÁT KHAO ĐOÀN TỤ (TRUYỆN THƠ)
        createTopicWithLessons(grade11, semester1, 3, "Khát khao đoàn tụ (Truyện thơ)", 12,
                new String[][] {
                    {"Lời tiễn dặn (Trích Tiễn dặn người yêu – truyện thơ dân tộc Thái)", ""},
                    {"Tú Uyên gặp Giáng Kiều (Trích Bích Câu kì ngộ – Vũ Quốc Trân)", ""},
                    {"Người ngồi đợi trước hiên nhà (Huỳnh Như Phương)", ""},
                    {"Thực hành tiếng Việt", ""}
                });

        createTopicWithLessons(grade11, semester1, 4, "Gia đình và sức khỏe tinh thần (Văn bản thông tin)", 12,
                new String[][] {
                    {"Đối thoại trong gia đình hiện đại", "(Bài đọc thực tế)"},
                    {"Thấu hiểu cảm xúc tuổi vị thành niên", "(Văn bản thông tin)"},
                    {"Tìm kiếm sự trợ giúp khi gặp khủng hoảng tâm lý", "(Chuyên đề trải nghiệm)"},
                    {"Viết bài nghị luận về vấn đề sức khỏe tinh thần", ""},
                    {"Thảo luận nhóm về xây dựng gia đình hạnh phúc", ""}
                });

        // HỌC KỲ 2 - Lớp 11
        // Bài 6: SỐNG VỚI BIỂN RỪNG BAO LA (TRUYỆN NGẮN)
        createTopicWithLessons(grade11, semester2, 6, "Sống với biển rừng bao la (Truyện ngắn)", 15,
                new String[][] {
                    {"Chiếc sương (Bùi Hiển)", ""},
                    {"Muối của rừng (Nguyễn Huy Thiệp)", ""},
                    {"Tào phán Bẹch đơ thanh (Lỗ Bạch)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Kiến và người (Trần Duy Phiên)", ""},
                    {"Viết văn bản nghị luận về một vấn đề xã hội trong tác phẩm văn học", ""},
                    {"Trình bày ý kiến về một vấn đề trong tác phẩm văn học và xã hội", ""}
                });

        // Bài 7: NHỮNG ĐIỀU TRÔNG THẤY (NGUYỄN DU VÀ TÁC PHẨM)
        createTopicWithLessons(grade11, semester2, 7, "Những điều trông thấy (Nguyễn Du và tác phẩm)", 15,
                new String[][] {
                    {"Trao duyên (Trích Truyện Kiều – Nguyễn Du)", ""},
                    {"Độc 'Tiểu Thanh kí' (Nguyễn Du)", ""},
                    {"Kính gửi cụ Nguyễn Du (Tố Hữu)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Thuý Kiều hầu rượu Hoạn Thư – Thúc Sinh (Trích Truyện Kiều – Nguyễn Du)", ""},
                    {"Viết văn bản nghị luận về một vấn đề xã hội trong tác phẩm nghệ thuật hoặc tác phẩm văn học", ""},
                    {"Trình bày ý kiến về một vấn đề xã hội trong tác phẩm nghệ thuật hoặc tác phẩm văn học", ""}
                });

        // Bài 8: CÁI TÔI – THẾ GIỚI ĐỘC ĐÁO (THƠ)
        createTopicWithLessons(grade11, semester2, 8, "Cái tôi – Thế giới độc đáo (Thơ)", 10,
                new String[][] {
                    {"Nguyệt cầm (Xuân Diệu)", ""}
                });

        log.info("Topics and Lessons created for Grade 11");
    }

    private void createTopicsAndLessonsForGrade12() {
        Grade grade12 = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals("Lớp 12"))
                .findFirst()
                .orElse(null);

        if (grade12 == null) {
            log.warn("Grade 12 not found");
            return;
        }

        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade12.getGradeId())
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade 12");
            return;
        }

        CurriculumSemester semester1 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                .orElse(null);

        CurriculumSemester semester2 = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                .orElse(null);

        if (semester1 == null || semester2 == null) {
            log.warn("Semesters not found for grade 12");
            return;
        }

        // HỌC KỲ 1 - Lớp 12
        // Bài 1: NHỮNG SẮC ĐIỆU THI CA (THƠ CỔ ĐIỂN VÀ LÃNG MẠN)
        createTopicWithLessons(grade12, semester1, 1, "Những sắc điệu thi ca (Thơ cổ điển và lãng mạn)", 15,
                new String[][] {
                    {"Hoàng Hạc lâu (Thôi Hiệu)", ""},
                    {"Tràng giang (Huy Cận)", ""},
                    {"Xuân Diệu (Hoài Thanh – Hoài Chân)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Tiếng thơ (Lưu Trọng Lư)", ""},
                    {"Viết bài văn nghị luận so sánh, đánh giá hai tác phẩm thơ", ""},
                    {"So sánh, đánh giá hai tác phẩm thơ", ""}
                });

        // Bài 2: NHỮNG Ô CỬA NHÌN RA CUỘC SỐNG (TRUYỆN LÃNG MẠN VÀ HIỆN THỰC)
        createTopicWithLessons(grade12, semester1, 2, "Những ô cửa nhìn ra cuộc sống (Truyện lãng mạn và hiện thực)", 15,
                new String[][] {
                    {"Lão Hạc (Nam Cao)", ""},
                    {"Hai đứa trẻ (Thạch Lam)", ""},
                    {"Lá Diêu Bông (Hoàng Cầm)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Cuộc gặp gỡ tình cờ (Hi-gu-chi I-chi-y-ô)", ""},
                    {"Viết bài văn nghị luận về một vấn đề có liên quan đến tuổi trẻ", ""},
                    {"Trao đổi về một vấn đề liên quan đến cơ hội và thách thức đối với đất nước", ""}
                });

        // Bài 3: SÔNG NÚI LINH THIÊNG (TRUYỆN TRUYỀN KÌ, VĂN TẾ)
        createTopicWithLessons(grade12, semester1, 3, "Sông núi linh thiêng (Truyện truyền kì, văn tế)", 12,
                new String[][] {
                    {"Chuyện chức phán sự đền Tản Viên (Nguyễn Dữ)", ""},
                    {"Văn tế nghĩa sĩ Cần Giuộc (Nguyễn Đình Chiểu)", ""},
                    {"Vịnh Tây Viên sơn (Cao Bá Quát)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Trên đỉnh non Tản (Nguyễn Tuân)", ""},
                    {"Viết bài văn nghị luận so sánh, đánh giá hai tác phẩm truyện, kí hoặc kịch", ""}
                });

        createTopicWithLessons(grade12, semester1, 4, "Những vấn đề xã hội đương đại (Văn bản thông tin)", 12,
                new String[][] {
                    {"Giữ gìn bản sắc trong gia đình hiện đại", "(Văn bản thông tin)"},
                    {"Áp lực tâm lý trước ngưỡng cửa đại học", "(Bài đọc thực tế)"},
                    {"Ứng xử với tin giả và khủng hoảng truyền thông", "(Chuyên đề truyền thông)"},
                    {"Viết bài nghị luận về một vấn đề xã hội đương đại", ""},
                    {"Tọa đàm: Trách nhiệm công dân trẻ với cộng đồng", ""}
                });

        // HỌC KỲ 2 - Lớp 12
        // Bài 6: TRONG THẾ GIỚI CỦA GIẤC MƠ (THƠ)
        createTopicWithLessons(grade12, semester2, 6, "Trong thế giới của giấc mơ (Thơ)", 12,
                new String[][] {
                    {"Đây thôn Vĩ Dạ (Hàn Mặc Tử)", ""},
                    {"Đàn ghi ta của Lor-ca (Thanh Thảo)", ""},
                    {"San-vo-đo Đa-li và 'Sự dai dẳng của kí ức'", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Tự do (Pôn Ê-luy-a)", ""},
                    {"Viết bài văn nghị luận về một vấn đề liên quan đến tuổi trẻ", ""},
                    {"Trao đổi về một vấn đề liên quan đến cơ hội và thách thức đối với đất nước", ""}
                });

        // Bài 7: TRONG ÁNH ĐÈN THÀNH THỊ (TIỂU THUYẾT HIỆN ĐẠI)
        createTopicWithLessons(grade12, semester2, 7, "Trong ánh đèn thành thị (Tiểu thuyết hiện đại)", 15,
                new String[][] {
                    {"Hai quan niệm về gia đình và xã hội (Trích Số đỏ – Vũ Trọng Phụng)", ""},
                    {"Ở Va-xan (Uy-li-am Thác-cơ-rây)", ""},
                    {"Ấn Đài đầu thế kỉ XX (Đoàn Thị Tĩnh)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Ngày 30 Tết (Trích Mùa lá rụng trong vườn – Ma Văn Kháng)", ""},
                    {"Viết báo cáo kết quả của bài tập dự án về một vấn đề xã hội", ""},
                    {"Trình bày báo cáo kết quả bài tập dự án về một vấn đề xã hội", ""}
                });

        // Bài 8: TRĂNG XƯA, HẠC CŨ VỚI XUÂN NÀY... (TÁC GIẢ HỒ CHÍ MINH VÀ VĂN BẢN NGHỊ LUẬN)
        createTopicWithLessons(grade12, semester2, 8, "Trăng xưa, hạc cũ với xuân nay... (Tác giả Hồ Chí Minh và văn bản nghị luận)", 18,
                new String[][] {
                    {"Tuyên ngôn Độc lập (Hồ Chí Minh)", ""},
                    {"Nguyễn Trãi (Hồ Chí Minh)", ""},
                    {"Giá trị của tập 'Truyện và kí' (Nguyễn Ái Quốc) (Phạm Huy Thông)", ""},
                    {"Thực hành tiếng Việt", ""},
                    {"Những trò lố hay là Va-ren và Phan Bội Châu (Nguyễn Ái Quốc)", ""},
                    {"Cảnh rừng Việt Bắc (Hồ Chí Minh)", ""},
                    {"Viết bài phát biểu trong lễ phát động một phong trào hoặc một hoạt động xã hội", ""}
                });

        log.info("Topics and Lessons created for Grade 12");
    }

    private void createTopicWithLessons(Grade grade, CurriculumSemester semester,
                                       int topicOrder, String topicName, int periodsAllocated,
                                       String[][] lessonsData) {
        Topic topic = Topic.builder()
                .grade(grade)
                .curriculumSemester(semester)
                .topicName(topicName)
                .topicOrder(topicOrder)
                .description("Chủ đề " + topicOrder)
                .build();
        topic.setDeleted(false);
        topic.setActive(true);
        topic = topicRepository.save(topic);

        // Tạo các Lessons cho Topic
        for (int i = 0; i < lessonsData.length; i++) {
            Lesson lesson = Lesson.builder()
                    .grade(grade)
                    .curriculumSemester(semester)
                    .topic(topic)
                    .lessonName(lessonsData[i][0])
                    .lessonOrder(i + 1)
                    .periodsAllocated(periodsAllocated / lessonsData.length)
                    .build();
            lesson.setDeleted(false);
            lesson.setActive(true);
            lessonRepository.save(lesson);
        }

        log.info("Created Topic: {} with {} lessons", topicName, lessonsData.length);
    }


    @SuppressWarnings("unused")
    private void createLessonsForGrade(String gradeName, String[] lessonNames) {
        Grade grade = gradeRepository.findAll().stream()
                .filter(g -> g.getGradeName().equals(gradeName))
                .findFirst()
                .orElse(null);

        if (grade != null) {
            // Tìm curriculum của grade này
            Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade.getGradeId())
                    .stream()
                    .findFirst()
                    .orElse(null);

            if (curriculum == null) {
                log.warn("No curriculum found for grade: {}", gradeName);
                return;
            }

            // Tìm học kỳ 1 của curriculum này
            CurriculumSemester semester1 = curriculumSemesterRepository
                    .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                    .orElse(null);

            if (semester1 == null) {
                log.warn("No semester 1 found for curriculum of grade: {}", gradeName);
                return;
            }

            // Chia đều các bài học vào 2 học kỳ
            int halfLessons = lessonNames.length / 2;
            
            // Tạo bài học cho học kỳ 1
            for (int i = 0; i < halfLessons; i++) {
                Lesson lesson = Lesson.builder()
                        .grade(grade)
                        .curriculumSemester(semester1)
                        .lessonName(lessonNames[i])
                        .lessonOrder(i + 1)
                        .periodsAllocated(2) // Mặc định 2 tiết/bài
                        .build();
                lesson.setDeleted(false);
                lesson.setActive(true);
                lessonRepository.save(lesson);
            }

            // Tìm học kỳ 2
            CurriculumSemester semester2 = curriculumSemesterRepository
                    .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 2)
                    .orElse(null);

            if (semester2 != null) {
                // Tạo bài học cho học kỳ 2
                for (int i = halfLessons; i < lessonNames.length; i++) {
                    Lesson lesson = Lesson.builder()
                            .grade(grade)
                            .curriculumSemester(semester2)
                            .lessonName(lessonNames[i])
                            .lessonOrder(i - halfLessons + 1)
                            .periodsAllocated(2) // Mặc định 2 tiết/bài
                            .build();
                    lesson.setDeleted(false);
                    lesson.setActive(true);
                    lessonRepository.save(lesson);
                }
            }
        }
    }

    @Transactional
    private void addMatrices() {
        if (matrixRepository.count() == 0) {
            log.info("Creating matrices for all grades and assessment types...");
            
            // Lấy tất cả các khối lớp
            List<Grade> grades = gradeRepository.findAll();
            
            for (Grade grade : grades) {
                int gradeLevel = grade.getGradeLevel();
                
                // Tạo ma trận cho các assessment_type phổ biến
                createMatrixForGrade(grade, AssessmentType.MIDTERM, "Giữa kì 1", 1);
                createMatrixForGrade(grade, AssessmentType.MIDTERM, "Giữa kì 2", 2);
                createMatrixForGrade(grade, AssessmentType.FINAL, "Cuối kì 1", 1);
                createMatrixForGrade(grade, AssessmentType.FINAL, "Cuối kì 2", 2);
                
                // Tạo một vài ma trận kiểm tra 1 tiết và 15 phút cho các lớp
                if (gradeLevel >= 6 && gradeLevel <= 9) {
                    // THCS: thêm kiểm tra 1 tiết và 15 phút
                    createMatrixForGrade(grade, AssessmentType.PERIOD, "Kiểm tra 1 tiết", 1);
                    createMatrixForGrade(grade, AssessmentType.FIFTEEN_MINUTE, "Kiểm tra 15 phút", 1);
                }
            }
            
            log.info("Matrices created for all grades and assessment types");
        }
    }
    
    private void createMatrixForGrade(Grade grade, AssessmentType assessmentType, 
                                     String periodName, int semesterNumber) {
        String gradeName = grade.getGradeName();
        int totalQuestions = getTotalQuestionsForAssessment(assessmentType);
        
        // Tạo MatrixPercentage với tỷ lệ phù hợp theo loại kiểm tra
        MatrixPercentage percentage = createPercentageForAssessment(assessmentType, totalQuestions);
        
        // Tạo tên ma trận
        String matrixName = String.format("Ma trận đề %s môn Ngữ văn %s - %s", 
                assessmentType.getDisplayName(), gradeName, periodName);
        
        Matrix matrix = Matrix.builder()
                .grade(grade)
                .name(matrixName)
                .totalQuestions(totalQuestions)
                .percentage(percentage)
                .build();
        matrix.setAssessmentType(assessmentType);
        matrix.setDeleted(false);
        matrix.setActive(true);
        matrixRepository.save(matrix);
        
        log.info("Matrix created: {} - {}", gradeName, matrixName);
    }
    
    private int getTotalQuestionsForAssessment(AssessmentType assessmentType) {
        return switch (assessmentType) {
            case FIFTEEN_MINUTE -> 5;      // Kiểm tra 15 phút: 5 câu
            case PERIOD -> 8;              // Kiểm tra 1 tiết: 8 câu
            case MIDTERM -> 10;            // Giữa kì: 10 câu
            case FINAL -> 12;              // Cuối kì: 12 câu
            default -> 10;
        };
    }
    
    private MatrixPercentage createPercentageForAssessment(AssessmentType assessmentType, int totalQuestions) {
        return switch (assessmentType) {
            case FIFTEEN_MINUTE -> {
                // Kiểm tra 15 phút: Đọc 100%, Nhận biết 60%, Thông hiểu 40%
                yield MatrixPercentage.builder()
                        .percentageReading(100.0)
                        .percentageWriting(0.0)
                        .percentageRecognition(60.0)
                        .percentageUnderstanding(40.0)
                        .percentageApplication(0.0)
                        .percentageHighApplication(0.0)
                        .percentageBasic(100.0)
                        .percentageAdvanced(0.0)
                        .totalScore(10)
                        .build();
            }
            case PERIOD -> {
                // Kiểm tra 1 tiết: Đọc 70%, Viết 30%, Nhận biết 40%, Thông hiểu 40%, Vận dụng 20%
                yield MatrixPercentage.builder()
                        .percentageReading(70.0)
                        .percentageWriting(30.0)
                        .percentageRecognition(40.0)
                        .percentageUnderstanding(40.0)
                        .percentageApplication(20.0)
                        .percentageHighApplication(0.0)
                        .percentageBasic(80.0)
                        .percentageAdvanced(20.0)
                        .totalScore(10)
                        .build();
            }
            case MIDTERM -> {
                // Giữa kì: Đọc 60%, Viết 40%, Nhận biết 30%, Thông hiểu 40%, Vận dụng 20%, Vận dụng cao 10%
                yield MatrixPercentage.builder()
                        .percentageReading(60.0)
                        .percentageWriting(40.0)
                        .percentageRecognition(30.0)
                        .percentageUnderstanding(40.0)
                        .percentageApplication(20.0)
                        .percentageHighApplication(10.0)
                        .percentageBasic(70.0)
                        .percentageAdvanced(30.0)
                        .totalScore(10)
                        .build();
            }
            case FINAL -> {
                // Cuối kì: Đọc 50%, Viết 50%, Nhận biết 25%, Thông hiểu 35%, Vận dụng 25%, Vận dụng cao 15%
                yield MatrixPercentage.builder()
                        .percentageReading(50.0)
                        .percentageWriting(50.0)
                        .percentageRecognition(25.0)
                        .percentageUnderstanding(35.0)
                        .percentageApplication(25.0)
                        .percentageHighApplication(15.0)
                        .percentageBasic(60.0)
                        .percentageAdvanced(40.0)
                        .totalScore(10)
                        .build();
            }
            default -> {
                // Mặc định: giống giữa kì
                yield MatrixPercentage.builder()
                        .percentageReading(60.0)
                        .percentageWriting(40.0)
                        .percentageRecognition(30.0)
                        .percentageUnderstanding(40.0)
                        .percentageApplication(20.0)
                        .percentageHighApplication(10.0)
                        .percentageBasic(70.0)
                        .percentageAdvanced(30.0)
                        .totalScore(10)
                        .build();
            }
        };
    }

    @Transactional
    private void addMatrixDetails() {
        if (matrixDetailRepository.count() == 0) {
            List<Matrix> matrices = matrixRepository.findAll();
            
            if (matrices.isEmpty()) {
                log.warn("No matrices found to create matrix details");
                return;
            }

            // Lấy levels và skills một lần
            Level nhanBiet = levelRepository.findAll().stream()
                    .filter(l -> "Nhận biết".equals(l.getName()))
                    .findFirst()
                    .orElse(null);
            Level thongHieu = levelRepository.findAll().stream()
                    .filter(l -> "Thông hiểu".equals(l.getName()))
                    .findFirst()
                    .orElse(null);
            Level vanDung = levelRepository.findAll().stream()
                    .filter(l -> "Vận dụng".equals(l.getName()))
                    .findFirst()
                    .orElse(null);
            Level vanDungCao = levelRepository.findAll().stream()
                    .filter(l -> "Vận dụng cao".equals(l.getName()))
                    .findFirst()
                    .orElse(null);

            Skill docSkill = skillRepository.findAll().stream()
                    .filter(s -> "READING".equals(s.getName()))
                    .findFirst()
                    .orElse(null);
            Skill vietSkill = skillRepository.findAll().stream()
                    .filter(s -> "WRITING".equals(s.getName()))
                    .findFirst()
                    .orElse(null);

            if (nhanBiet == null || thongHieu == null || vanDung == null || vanDungCao == null ||
                    docSkill == null || vietSkill == null) {
                log.warn("Missing required data for matrix details");
                return;
            }

            QuestionTypeEnums tracNghiem = QuestionTypeEnums.MULTIPLE_CHOICE;
            QuestionTypeEnums tuLuan = QuestionTypeEnums.ESSAY;

            // Tạo matrix details cho tất cả các ma trận
            for (Matrix matrix : matrices) {
                createMatrixDetailsForMatrix(matrix, nhanBiet, thongHieu, vanDung, vanDungCao, 
                                            docSkill, vietSkill, tracNghiem, tuLuan);
            }

            log.info("✅ Matrix details created for {} matrices", matrices.size());
        }
    }
    
    private void createMatrixDetailsForMatrix(Matrix matrix, Level nhanBiet, Level thongHieu, 
                                            Level vanDung, Level vanDungCao,
                                            Skill docSkill, Skill vietSkill,
                                            QuestionTypeEnums tracNghiem, QuestionTypeEnums tuLuan) {
        // Lấy gradeId trực tiếp từ database mà không cần truy cập Grade proxy
        Long gradeId;
        try {
            gradeId = (Long) entityManager.createNativeQuery(
                "SELECT grade_id FROM matrix WHERE matrix_id = :matrixId"
            )
            .setParameter("matrixId", matrix.getId())
            .getSingleResult();
        } catch (NoResultException e) {
            log.warn("Matrix not found in database with id: {}", matrix.getId());
            return;
        }
        
        if (gradeId == null) {
            log.warn("GradeId is null for matrix: {}", matrix.getId());
            return;
        }
        
        // Fetch Grade entity trực tiếp từ repository
        Grade fullGrade = gradeRepository.findById(gradeId).orElse(null);
        if (fullGrade == null) {
            log.warn("Grade not found with id: {}", gradeId);
            return;
        }
        
        // Fetch lại matrix để đảm bảo có đầy đủ thông tin
        Matrix matrixWithGrade = matrixRepository.findById(matrix.getId()).orElse(null);
        if (matrixWithGrade == null) {
            log.warn("Matrix not found with id: {}", matrix.getId());
            return;
        }
        
        AssessmentType assessmentType = matrixWithGrade.getAssessmentType();
        
        // Xác định học kỳ dựa trên tên ma trận
        int semesterNumber = 1; // Mặc định học kỳ 1
        String matrixName = matrix.getName();
        if (matrixName.contains("kì 2") || matrixName.contains("kỳ 2")) {
            semesterNumber = 2;
        }
        
        // Tìm curriculum của grade
        Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(gradeId)
                .stream()
                .findFirst()
                .orElse(null);

        if (curriculum == null) {
            log.warn("No curriculum found for grade: {}", fullGrade.getGradeName());
            return;
        }

        // Tìm học kỳ
        CurriculumSemester semester = curriculumSemesterRepository
                .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), semesterNumber)
                .orElse(null);

        if (semester == null) {
            log.warn("No semester {} found for grade: {}", semesterNumber, fullGrade.getGradeName());
            return;
        }

        // Lấy topics của học kỳ
        java.util.List<Topic> topics = topicRepository
                .findByIsDeletedFalseAndCurriculumSemester_IdOrderByTopicOrder(semester.getId());

        if (topics.isEmpty()) {
            log.warn("No topics found for semester {} of grade: {}", semesterNumber, fullGrade.getGradeName());
            return;
        }

        // Chọn topics cho Đọc và Viết
        Topic topic1 = topics.size() > 0 ? topics.get(0) : null;
        Topic topic2 = topics.size() > 1 ? topics.get(1) : null;
        Topic topic3 = topics.size() > 2 ? topics.get(2) : null;
        Topic topic4 = topics.size() > 3 ? topics.get(3) : topic1;

        java.util.List<Topic> docTopics = java.util.Arrays.asList(topic1, topic2, topic3, topic4);
        java.util.List<Topic> vietTopics = java.util.Arrays.asList(
                topics.size() > 4 ? topics.get(4) : topic1,
                topics.size() > 5 ? topics.get(5) : topic2
        );

        // Tạo matrix details dựa trên assessment type
        MatrixPercentage percentage = matrix.getPercentage();
        int totalQuestions = matrix.getTotalQuestions();
        
        if (assessmentType == AssessmentType.FIFTEEN_MINUTE) {
            // Kiểm tra 15 phút: 5 câu, chỉ Đọc, Nhận biết 60%, Thông hiểu 40%
            int nhanBietCount = (int) Math.round(totalQuestions * percentage.getPercentageRecognition() / 100.0);
            int thongHieuCount = totalQuestions - nhanBietCount;
            
            if (nhanBietCount > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, nhanBiet, tracNghiem, nhanBietCount);
            }
            if (thongHieuCount > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, thongHieu, tracNghiem, thongHieuCount);
            }
        } else if (assessmentType == AssessmentType.PERIOD) {
            // Kiểm tra 1 tiết: 8 câu, Đọc 70%, Viết 30%
            int docCount = (int) Math.round(totalQuestions * percentage.getPercentageReading() / 100.0);
            int vietCount = totalQuestions - docCount;
            
            // Đọc: Nhận biết 40%, Thông hiểu 40%, Vận dụng 20%
            int docNhanBiet = (int) Math.round(docCount * 0.5);
            int docThongHieu = (int) Math.round(docCount * 0.3);
            int docVanDung = docCount - docNhanBiet - docThongHieu;
            
            if (docNhanBiet > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, nhanBiet, tracNghiem, docNhanBiet);
            }
            if (docThongHieu > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, thongHieu, tuLuan, docThongHieu);
            }
            if (docVanDung > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, vanDung, tuLuan, docVanDung);
            }
            
            // Viết: Thông hiểu 100%
            if (vietCount > 0) {
                createMatrixDetailMultipleTopics(matrix, vietTopics, vietSkill, thongHieu, tuLuan, vietCount);
            }
        } else if (assessmentType == AssessmentType.MIDTERM) {
            // Giữa kì: 10 câu, Đọc 60%, Viết 40%
            int docCount = (int) Math.round(totalQuestions * percentage.getPercentageReading() / 100.0);
            int vietCount = totalQuestions - docCount;
            
            // Đọc: Nhận biết 30%, Thông hiểu 40%, Vận dụng 20%, Vận dụng cao 10%
            int docNhanBiet = (int) Math.round(docCount * percentage.getPercentageRecognition() / 100.0);
            int docThongHieu = (int) Math.round(docCount * percentage.getPercentageUnderstanding() / 100.0);
            int docVanDung = (int) Math.round(docCount * percentage.getPercentageApplication() / 100.0);
            int docVanDungCao = docCount - docNhanBiet - docThongHieu - docVanDung;
            
            if (docNhanBiet > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, nhanBiet, tracNghiem, docNhanBiet);
            }
            if (docThongHieu > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, thongHieu, tuLuan, docThongHieu);
            }
            if (docVanDung > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, vanDung, tuLuan, docVanDung);
            }
            if (docVanDungCao > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, vanDungCao, tuLuan, docVanDungCao);
            }
            
            // Viết: Thông hiểu 75%, Vận dụng 25%
            int vietThongHieu = (int) Math.round(vietCount * 0.75);
            int vietVanDung = vietCount - vietThongHieu;
            
            if (vietThongHieu > 0) {
                createMatrixDetailMultipleTopics(matrix, vietTopics, vietSkill, thongHieu, tuLuan, vietThongHieu);
            }
            if (vietVanDung > 0) {
                createMatrixDetailMultipleTopics(matrix, vietTopics, vietSkill, vanDung, tuLuan, vietVanDung);
            }
        } else if (assessmentType == AssessmentType.FINAL) {
            // Cuối kì: 12 câu, Đọc 50%, Viết 50%
            int docCount = (int) Math.round(totalQuestions * percentage.getPercentageReading() / 100.0);
            int vietCount = totalQuestions - docCount;
            
            // Đọc: Nhận biết 25%, Thông hiểu 35%, Vận dụng 25%, Vận dụng cao 15%
            int docNhanBiet = (int) Math.round(docCount * percentage.getPercentageRecognition() / 100.0);
            int docThongHieu = (int) Math.round(docCount * percentage.getPercentageUnderstanding() / 100.0);
            int docVanDung = (int) Math.round(docCount * percentage.getPercentageApplication() / 100.0);
            int docVanDungCao = docCount - docNhanBiet - docThongHieu - docVanDung;
            
            if (docNhanBiet > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, nhanBiet, tracNghiem, docNhanBiet);
            }
            if (docThongHieu > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, thongHieu, tuLuan, docThongHieu);
            }
            if (docVanDung > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, vanDung, tuLuan, docVanDung);
            }
            if (docVanDungCao > 0) {
                createMatrixDetailMultipleTopics(matrix, docTopics, docSkill, vanDungCao, tuLuan, docVanDungCao);
            }
            
            // Viết: Thông hiểu 40%, Vận dụng 40%, Vận dụng cao 20%
            int vietThongHieu = (int) Math.round(vietCount * 0.4);
            int vietVanDung = (int) Math.round(vietCount * 0.4);
            int vietVanDungCao = vietCount - vietThongHieu - vietVanDung;
            
            if (vietThongHieu > 0) {
                createMatrixDetailMultipleTopics(matrix, vietTopics, vietSkill, thongHieu, tuLuan, vietThongHieu);
            }
            if (vietVanDung > 0) {
                createMatrixDetailMultipleTopics(matrix, vietTopics, vietSkill, vanDung, tuLuan, vietVanDung);
            }
            if (vietVanDungCao > 0) {
                createMatrixDetailMultipleTopics(matrix, vietTopics, vietSkill, vanDungCao, tuLuan, vietVanDungCao);
            }
        }
        
        log.debug("Matrix details created for: {} - {}", fullGrade.getGradeName(), matrix.getName());
    }

    @Transactional
    private void addSamplePassages() {
        if (passageRepository.count() > 0) {
            log.info("Passages already exist, skipping sample passage seeding");
            return;
        }

        List<Lesson> lessons = lessonRepository.findAll();
        if (lessons.isEmpty()) {
            log.warn("No lessons found; skipping passage seeding");
            return;
        }

        int totalPassages = 0;
        for (Lesson lesson : lessons) {
            // Lấy gradeId trực tiếp từ database mà không cần truy cập Grade proxy
            Long gradeId;
            try {
                gradeId = (Long) entityManager.createNativeQuery(
                    "SELECT grade_id FROM lesson WHERE lesson_id = :lessonId"
                )
                .setParameter("lessonId", lesson.getId())
                .getSingleResult();
            } catch (NoResultException e) {
                log.warn("Lesson not found in database with id: {}", lesson.getId());
                continue;
            }
            
            if (gradeId == null) {
                log.warn("GradeId is null for lesson: {}", lesson.getId());
                continue;
            }
            
            // Fetch Grade entity trực tiếp từ repository
            Grade fullGrade = gradeRepository.findById(gradeId).orElse(null);
            if (fullGrade == null) {
                log.warn("Grade not found with id: {}", gradeId);
                continue;
            }

            // Tạo passage mẫu cho lesson
            String passageTitle = String.format("Bài đọc: %s", lesson.getLessonName());
            String passageContent = String.format(
                """
                <p>Đây là bài đọc mẫu cho bài học <strong>%s</strong> của khối lớp <strong>%s</strong>.</p>
                <p>Bài đọc này cung cấp nội dung liên quan đến chủ đề của bài học, giúp học sinh hiểu sâu hơn về nội dung đã được học.</p>
                <p>Giáo viên có thể sử dụng bài đọc này để tạo các câu hỏi đọc hiểu hoặc tự luận phù hợp với mức độ của học sinh.</p>
                """,
                lesson.getLessonName(),
                fullGrade.getGradeName()
            );

            Passage passage = Passage.builder()
                    .title(passageTitle)
                    .content(passageContent)
                    .lesson(lesson)
                    .grade(fullGrade)
                    .build();
            passage.setDeleted(false);
            passage.setActive(true);
            passageRepository.save(passage);
            totalPassages++;
        }

        log.info("Seeded {} sample passages for {} lessons", totalPassages, lessons.size());
    }

    @Transactional
    private void addSampleQuestions() {
        if (questionRepository.count() > 0) {
            log.info("Questions already exist, skipping sample question seeding");
            return;
        }

        List<Lesson> lessons = lessonRepository.findAll();
        if (lessons.isEmpty()) {
            log.warn("No lessons found; skipping question seeding");
            return;
        }

        Map<Long, Grade> gradeCache = gradeRepository.findAll().stream()
                .collect(Collectors.toMap(Grade::getGradeId, grade -> grade));

        Map<String, Level> levelsByName = levelRepository.findAll().stream()
                .collect(Collectors.toMap(Level::getName, level -> level, (existing, replacement) -> existing));

        Level nhanBiet = levelsByName.get("Nhận biết");
        Level thongHieu = levelsByName.get("Thông hiểu");
        Level vanDung = levelsByName.get("Vận dụng");
        Level vanDungCao = levelsByName.get("Vận dụng cao");

        if (nhanBiet == null || thongHieu == null || vanDung == null || vanDungCao == null) {
            log.warn("Missing required levels to seed sample questions");
            return;
        }

        // Lấy skills từ repository
        Skill readingSkill = skillRepository.findAll().stream()
                .filter(s -> "READING".equals(s.getName()))
                .findFirst()
                .orElse(null);
        Skill writingSkill = skillRepository.findAll().stream()
                .filter(s -> "WRITING".equals(s.getName()))
                .findFirst()
                .orElse(null);

        if (readingSkill == null || writingSkill == null) {
            log.warn("Missing required skills (READING or WRITING) to seed sample questions");
            return;
        }

        Optional<Account> adminAccount = accountRepository.findByUsername(adminUsername);
        Account creator = adminAccount.orElseGet(() ->
                accountRepository.findAll().stream().findFirst().orElse(null));

        if (creator == null) {
            log.warn("No available account to assign as question creator; skipping question seeding");
            return;
        }

        int totalQuestions = 0;

        for (Lesson lesson : lessons) {
            // Lấy gradeId trực tiếp từ database mà không cần truy cập Grade proxy
            Long gradeId;
            try {
                gradeId = (Long) entityManager.createNativeQuery(
                    "SELECT grade_id FROM lesson WHERE lesson_id = :lessonId"
                )
                .setParameter("lessonId", lesson.getId())
                .getSingleResult();
            } catch (NoResultException e) {
                log.warn("Lesson not found in database with id: {}", lesson.getId());
                continue;
            }
            
            if (gradeId == null) {
                log.warn("GradeId is null for lesson: {}", lesson.getId());
                continue;
            }
            
            // Lấy Grade entity từ cache hoặc repository
            Grade gradeEntity = gradeCache.get(gradeId);
            if (gradeEntity == null) {
                gradeEntity = gradeRepository.findById(gradeId).orElse(null);
                if (gradeEntity == null) {
                    log.warn("Grade not found with id: {}", gradeId);
                    continue;
                }
            }
            
            String gradeLabel = Optional.ofNullable(gradeEntity.getGradeName()).orElse("Khối không xác định");
            String lessonName = Optional.ofNullable(lesson.getLessonName()).orElse("Bài học không tên");

            // Multiple choice question (Đọc hiểu) - Skill: READING
            QuestionEntity readingQuestion = QuestionEntity.builder()
                    .questionType(QuestionTypeEnums.MULTIPLE_CHOICE)
                    .questionText(String.format("[Đọc hiểu] %s - %s: Ý chính của đoạn trích là gì?", gradeLabel, lessonName))
                    .explanationText("Chọn phương án mô tả chính xác nội dung trọng tâm của bài đọc.")
                    .search((lessonName + " " + gradeLabel + " doc hieu").toLowerCase())
                    .level(nhanBiet)
                    .grade(gradeEntity)
                    .lesson(lesson)
                    .skill(readingSkill)
                    .creator(creator)
                    .build();
            readingQuestion.setDeleted(false);
            readingQuestion.setActive(true);
            QuestionEntity savedReadingQuestion = questionRepository.save(readingQuestion);
            createOptionsForQuestion(savedReadingQuestion, lessonName);
            totalQuestions++;

            // Essay question (Viết) - Skill: WRITING
            QuestionEntity writingQuestion = QuestionEntity.builder()
                    .questionType(QuestionTypeEnums.ESSAY)
                    .questionText(String.format("[Tự luận] %s - %s: Trình bày suy nghĩ của em về thông điệp chính của bài học.", gradeLabel, lessonName))
                    .explanationText("Nêu rõ luận điểm, dẫn chứng sát với nội dung văn bản và liên hệ thực tế.")
                    .search((lessonName + " " + gradeLabel + " tu luan").toLowerCase())
                    .level(thongHieu)
                    .grade(gradeEntity)
                    .lesson(lesson)
                    .skill(writingSkill)
                    .creator(creator)
                    .build();
            writingQuestion.setDeleted(false);
            writingQuestion.setActive(true);
            questionRepository.save(writingQuestion);
            totalQuestions++;

            // Optional advanced reading/writing variations - Skill: READING
            QuestionEntity appliedReadingQuestion = QuestionEntity.builder()
                    .questionType(QuestionTypeEnums.MULTIPLE_CHOICE)
                    .questionText(String.format("[Vận dụng] %s - %s: Chi tiết nào thể hiện rõ nhất cảm xúc của tác giả?", gradeLabel, lessonName))
                    .explanationText("Phân tích kĩ chi tiết quan trọng, xác định cảm xúc và tác dụng nghệ thuật.")
                    .search((lessonName + " " + gradeLabel + " phan tich doc").toLowerCase())
                    .level(vanDung)
                    .grade(gradeEntity)
                    .lesson(lesson)
                    .skill(readingSkill)
                    .creator(creator)
                    .build();
            appliedReadingQuestion.setDeleted(false);
            appliedReadingQuestion.setActive(true);
            QuestionEntity savedAppliedReading = questionRepository.save(appliedReadingQuestion);
            createOptionsForQuestion(savedAppliedReading, lessonName);
            totalQuestions++;

            // Advanced essay question (Vận dụng cao) - Skill: WRITING
            QuestionEntity advancedEssayQuestion = QuestionEntity.builder()
                    .questionType(QuestionTypeEnums.ESSAY)
                    .questionText(String.format("[Vận dụng cao] %s - %s: Liên hệ giá trị bài học với vấn đề đời sống hiện nay.", gradeLabel, lessonName))
                    .explanationText("Bài viết cần có mở bài, thân bài, kết bài; nêu rõ quan điểm và liên hệ thực tiễn.")
                    .search((lessonName + " " + gradeLabel + " van dung cao").toLowerCase())
                    .level(vanDungCao)
                    .grade(gradeEntity)
                    .lesson(lesson)
                    .skill(writingSkill)
                    .creator(creator)
                    .build();
            advancedEssayQuestion.setDeleted(false);
            advancedEssayQuestion.setActive(true);
            questionRepository.save(advancedEssayQuestion);
            totalQuestions++;
        }

        // Tạo câu hỏi mẫu cho bài học "Thơ Nguyễn"
        createQuestionsForThoNguyen(lessons, gradeCache, nhanBiet, thongHieu, vanDung, vanDungCao, 
                                    readingSkill, writingSkill, creator);
        
        // Tạo câu hỏi mẫu cho bài học "Đám sán đi chính phục nữ thần Mặt Trời" (kỹ năng Viết)
        createQuestionsForDamSan(lessons, gradeCache, thongHieu, vanDung, writingSkill, creator);

        log.info("Seeded {} sample questions across {} lessons", totalQuestions, lessons.size());
    }

    private void createQuestionsForThoNguyen(List<Lesson> lessons, Map<Long, Grade> gradeCache,
                                            Level nhanBiet, Level thongHieu, Level vanDung, Level vanDungCao,
                                            Skill readingSkill, Skill writingSkill, Account creator) {
        // Tìm bài học "Thơ Nguyễn" - có thể có thêm text trong ngoặc
        Optional<Lesson> thoNguyenLesson = lessons.stream()
                .filter(l -> l.getLessonName() != null && 
                            (l.getLessonName().equals("Thơ Nguyễn") || 
                             l.getLessonName().startsWith("Thơ Nguyễn")))
                .findFirst();

        if (thoNguyenLesson.isEmpty()) {
            log.warn("Lesson 'Thơ Nguyễn' not found. Available lessons: {}", 
                    lessons.stream().map(Lesson::getLessonName).filter(Objects::nonNull).toList());
            return;
        }

        Lesson lesson = thoNguyenLesson.get();
        log.info("Found lesson 'Thơ Nguyễn' with ID: {}, Name: {}", lesson.getId(), lesson.getLessonName());
        
        Long gradeId = (Long) entityManager.createNativeQuery(
                "SELECT grade_id FROM lesson WHERE lesson_id = :lessonId"
        )
        .setParameter("lessonId", lesson.getId())
        .getSingleResult();

        Grade gradeEntity = gradeCache.get(gradeId);
        if (gradeEntity == null) {
            gradeEntity = gradeRepository.findById(gradeId).orElse(null);
            if (gradeEntity == null) {
                log.warn("Grade not found for lesson 'Thơ Nguyễn' with gradeId: {}", gradeId);
                return;
            }
        }

        String gradeLabel = Optional.ofNullable(gradeEntity.getGradeName()).orElse("Khối không xác định");
        log.info("Creating questions for lesson 'Thơ Nguyễn' in grade: {}", gradeLabel);

        // 2 câu (Nhận biết - Trắc nghiệm) - Skill: READING
        String[] nhanBietQuestions = {
            String.format("[Nhận biết - Câu 1] %s - Thơ Nguyễn: Tác giả Xuân Diệu được mệnh danh là gì?", gradeLabel),
            String.format("[Nhận biết - Câu 2] %s - Thơ Nguyễn: Phong trào thơ nào mà Xuân Diệu là đại diện tiêu biểu?", gradeLabel)
        };
        
        for (int i = 1; i <= 2; i++) {
            QuestionEntity question = QuestionEntity.builder()
                    .questionType(QuestionTypeEnums.MULTIPLE_CHOICE)
                    .questionText(nhanBietQuestions[i - 1])
                    .explanationText("Câu hỏi kiểm tra kiến thức cơ bản về tác giả Xuân Diệu trong bài học Thơ Nguyễn.")
                    .search(("Thơ Nguyễn " + gradeLabel + " nhan biet doc hieu").toLowerCase())
                    .level(nhanBiet)
                    .grade(gradeEntity)
                    .lesson(lesson)
                    .skill(readingSkill)
                    .creator(creator)
                    .build();
            question.setDeleted(false);
            question.setActive(true);
            question.setStatus(QuestionStatus.APPROVED);
            QuestionEntity savedQuestion = questionRepository.save(question);
            createOptionsForThoNguyen(savedQuestion, i);
        }

        // 2 câu (Thông hiểu - Tự luận) - Skill: READING
        for (int i = 1; i <= 2; i++) {
            QuestionEntity question = QuestionEntity.builder()
                    .questionType(QuestionTypeEnums.ESSAY)
                    .questionText(String.format("[Thông hiểu - Câu %d] %s - Thơ Nguyễn: Phân tích một đặc điểm nghệ thuật nổi bật trong thơ Xuân Diệu được học trong bài.", i, gradeLabel))
                    .explanationText("Học sinh cần phân tích được đặc điểm nghệ thuật, có dẫn chứng cụ thể từ bài học.")
                    .search(("Thơ Nguyễn " + gradeLabel + " thong hieu tu luan doc hieu").toLowerCase())
                    .level(thongHieu)
                    .grade(gradeEntity)
                    .lesson(lesson)
                    .skill(readingSkill)
                    .creator(creator)
                    .build();
            question.setDeleted(false);
            question.setActive(true);
            question.setStatus(QuestionStatus.APPROVED);
            questionRepository.save(question);
        }

        // 1 câu (Vận dụng - Tự luận) - Skill: READING
        QuestionEntity vanDungQuestion = QuestionEntity.builder()
                .questionType(QuestionTypeEnums.ESSAY)
                .questionText(String.format("[Vận dụng] %s - Thơ Nguyễn: So sánh phong cách thơ của Xuân Diệu với một nhà thơ khác cùng thời.", gradeLabel))
                .explanationText("Học sinh cần so sánh được phong cách, có phân tích cụ thể và đưa ra nhận xét.")
                .search(("Thơ Nguyễn " + gradeLabel + " van dung tu luan doc hieu").toLowerCase())
                .level(vanDung)
                .grade(gradeEntity)
                .lesson(lesson)
                .skill(readingSkill)
                .creator(creator)
                .build();
        vanDungQuestion.setDeleted(false);
        vanDungQuestion.setActive(true);
        vanDungQuestion.setStatus(QuestionStatus.APPROVED);
        questionRepository.save(vanDungQuestion);

        // 1 câu (Vận dụng cao - Tự luận) - Skill: READING
        QuestionEntity vanDungCaoQuestion = QuestionEntity.builder()
                .questionType(QuestionTypeEnums.ESSAY)
                .questionText(String.format("[Vận dụng cao] %s - Thơ Nguyễn: Liên hệ giá trị thẩm mỹ và tư tưởng trong thơ Xuân Diệu với văn học đương đại.", gradeLabel))
                .explanationText("Học sinh cần phân tích sâu, liên hệ với văn học đương đại, có quan điểm cá nhân rõ ràng.")
                .search(("Thơ Nguyễn " + gradeLabel + " van dung cao tu luan doc hieu").toLowerCase())
                .level(vanDungCao)
                .grade(gradeEntity)
                .lesson(lesson)
                .skill(readingSkill)
                .creator(creator)
                .build();
        vanDungCaoQuestion.setDeleted(false);
        vanDungCaoQuestion.setActive(true);
        vanDungCaoQuestion.setStatus(QuestionStatus.APPROVED);
        questionRepository.save(vanDungCaoQuestion);

        log.info("Created 6 sample questions for lesson 'Thơ Nguyễn' (2 Nhận biết - Trắc nghiệm, 2 Thông hiểu - Tự luận, 1 Vận dụng - Tự luận, 1 Vận dụng cao - Tự luận)");
    }

    private void createQuestionsForDamSan(List<Lesson> lessons, Map<Long, Grade> gradeCache,
                                         Level thongHieu, Level vanDung,
                                         Skill writingSkill, Account creator) {
        Optional<Lesson> damSanLesson = lessons.stream()
                .filter(l -> l.getLessonName() != null && 
                            (l.getLessonName().contains("Đám sán") || l.getLessonName().contains("Đám Sán")) && 
                            (l.getLessonName().contains("chính phục") || l.getLessonName().contains("chinh phục")) &&
                            l.getLessonName().contains("Mặt Trời"))
                .findFirst();

        if (damSanLesson.isEmpty()) {
            log.warn("Lesson 'Đám sán đi chính phục nữ thần Mặt Trời' not found, skipping sample questions");
            return;
        }

        Lesson lesson = damSanLesson.get();
        Long gradeId = (Long) entityManager.createNativeQuery(
                "SELECT grade_id FROM lesson WHERE lesson_id = :lessonId"
        )
        .setParameter("lessonId", lesson.getId())
        .getSingleResult();

        Grade gradeEntity = gradeCache.get(gradeId);
        if (gradeEntity == null) {
            gradeEntity = gradeRepository.findById(gradeId).orElse(null);
            if (gradeEntity == null) {
                log.warn("Grade not found for lesson 'Đám sán đi chính phục nữ thần Mặt Trời'");
                return;
            }
        }

        String gradeLabel = Optional.ofNullable(gradeEntity.getGradeName()).orElse("Khối không xác định");
        String lessonName = Optional.ofNullable(lesson.getLessonName()).orElse("Đám sán đi chính phục nữ thần Mặt Trời");

        // 3 câu (Thông hiểu - Tự luận) - Skill: WRITING
        String[] thongHieuQuestions = {
            String.format("[Thông hiểu - Câu 1] %s - %s: Phân tích nhân vật Đám Sán trong cuộc chinh phục nữ thần Mặt Trời.", gradeLabel, lessonName),
            String.format("[Thông hiểu - Câu 2] %s - %s: Nêu ý nghĩa của cuộc chinh phục nữ thần Mặt Trời trong sử thi Ê-đê.", gradeLabel, lessonName),
            String.format("[Thông hiểu - Câu 3] %s - %s: Phân tích giá trị văn hóa dân tộc được thể hiện qua câu chuyện.", gradeLabel, lessonName)
        };

        for (int i = 0; i < 3; i++) {
            QuestionEntity question = QuestionEntity.builder()
                    .questionType(QuestionTypeEnums.ESSAY)
                    .questionText(thongHieuQuestions[i])
                    .explanationText("Học sinh cần phân tích được nội dung, có dẫn chứng cụ thể từ văn bản.")
                    .search((lessonName + " " + gradeLabel + " thong hieu tu luan viet").toLowerCase())
                    .level(thongHieu)
                    .grade(gradeEntity)
                    .lesson(lesson)
                    .skill(writingSkill)
                    .creator(creator)
                    .build();
            question.setDeleted(false);
            question.setActive(true);
            question.setStatus(QuestionStatus.APPROVED);
            questionRepository.save(question);
        }

        // 1 câu (Vận dụng - Tự luận) - Skill: WRITING
        QuestionEntity vanDungQuestion = QuestionEntity.builder()
                .questionType(QuestionTypeEnums.ESSAY)
                .questionText(String.format("[Vận dụng] %s - %s: So sánh hình tượng người anh hùng trong sử thi Ê-đê với hình tượng anh hùng trong văn học dân gian Việt Nam.", gradeLabel, lessonName))
                .explanationText("Học sinh cần so sánh được hình tượng, có phân tích cụ thể và đưa ra nhận xét về điểm tương đồng và khác biệt.")
                .search((lessonName + " " + gradeLabel + " van dung tu luan viet").toLowerCase())
                .level(vanDung)
                .grade(gradeEntity)
                .lesson(lesson)
                .skill(writingSkill)
                .creator(creator)
                .build();
        vanDungQuestion.setDeleted(false);
        vanDungQuestion.setActive(true);
        vanDungQuestion.setStatus(QuestionStatus.APPROVED);
        questionRepository.save(vanDungQuestion);

        log.info("Created sample questions for lesson 'Đám sán đi chính phục nữ thần Mặt Trời' (Writing skill)");
    }

    private void createOptionsForThoNguyen(QuestionEntity question, int questionNumber) {
        List<String> optionTemplates;
        if (questionNumber == 1) {
            optionTemplates = List.of(
                "Ông hoàng thơ tình",
                "Nhà thơ mới nhất trong các nhà thơ mới",
                "Thi sĩ của tình yêu và tuổi trẻ",
                "Nhà thơ của mùa xuân"
            );
        } else {
            // Câu 2: Phong trào thơ nào mà Xuân Diệu là đại diện tiêu biểu?
            optionTemplates = List.of(
                "Phong trào Thơ mới",
                "Phong trào Thơ tự do",
                "Phong trào Thơ hiện đại",
                "Phong trào Thơ lãng mạn"
            );
        }

        for (int optionIndex = 0; optionIndex < optionTemplates.size(); optionIndex++) {
            String optionText = optionTemplates.get(optionIndex);
            OptionEntity option = OptionEntity.builder()
                    .optionText(optionText)
                    .explanationOption(optionIndex == 0
                            ? "Đây là đáp án chính xác về tác giả Xuân Diệu."
                            : "Phương án này không chính xác hoặc không đầy đủ.")
                    .isCorrect(optionIndex == 0)
                    .orderIndex(optionIndex + 1)
                    .build();
            option.setDeleted(false);
            option.setActive(true);
            OptionEntity savedOption = optionRepository.save(option);

            QuestionOption mapping = QuestionOption.builder()
                    .question(question)
                    .option(savedOption)
                    .orderIndex(optionIndex + 1)
                    .build();
            mapping.setDeleted(false);
            mapping.setActive(true);
            questionOptionRepository.save(mapping);
        }
    }

    // Method này không còn được sử dụng, đã được thay thế bằng cách lấy gradeId trực tiếp từ database
    @Deprecated
    private Grade resolveLessonGrade(Lesson lesson) {
        // Không sử dụng method này nữa vì nó truy cập Grade proxy có thể gây LazyInitializationException
        // Thay vào đó, sử dụng native query để lấy gradeId trực tiếp từ database
        return null;
    }

    private void createOptionsForQuestion(QuestionEntity question, String lessonName) {
        List<String> optionTemplates = List.of(
                "Nội dung chính đề cập đến %s và giá trị nhân văn của nó.",
                "Chi tiết mang màu sắc kì ảo để tạo không khí cho bài %s.",
                "Sự việc nhắc tới trong bài %s liên quan trực tiếp tới hiện tại.",
                "Bài %s chủ yếu nói về cảm xúc cá nhân của tác giả trước thiên nhiên."
        );

        for (int optionIndex = 0; optionIndex < optionTemplates.size(); optionIndex++) {
            String optionText = String.format(optionTemplates.get(optionIndex), lessonName);
            OptionEntity option = OptionEntity.builder()
                    .optionText(optionText)
                    .explanationOption(optionIndex == 0
                            ? "Đây là thông điệp trọng tâm được rút ra từ bài học."
                            : "Chi tiết này không phản ánh đầy đủ nội dung chính.")
                    .isCorrect(optionIndex == 0)
                    .orderIndex(optionIndex + 1)
                    .build();
            option.setDeleted(false);
            option.setActive(true);
            OptionEntity savedOption = optionRepository.save(option);

            QuestionOption mapping = QuestionOption.builder()
                    .question(question)
                    .option(savedOption)
                    .orderIndex(optionIndex + 1)
                    .build();
            mapping.setDeleted(false);
            mapping.setActive(true);
            questionOptionRepository.save(mapping);
        }
    }

    private void createMatrixDetailMultipleTopics(Matrix matrix, java.util.List<Topic> topics,
                                                  Skill skill, Level level,
                                                  QuestionTypeEnums questionType, int quantity) {
        MatrixDetail detail = MatrixDetail.builder()
                .matrix(matrix)
                .topics(new java.util.ArrayList<>(topics)) // Sử dụng ArrayList để có thể modify
                .skill(skill)
                .level(level)
                .questionType(questionType)
                .quantity(quantity)
                .build();
        detail.setDeleted(false);
        detail.setActive(true);
        matrixDetailRepository.save(detail);
    }

    @Transactional
    private void addClassrooms() {
        // Kiểm tra xem đã có lớp học nào chưa bị xóa chưa
        long existingClassrooms = classroomRepository.findAll().stream()
                .filter(c -> !c.isDeleted())
                .count();
        
        if (existingClassrooms > 0) {
            log.info("Classrooms already exist ({} active classrooms), skipping classroom seeding", existingClassrooms);
            return;
        }

        Role roleTeacher = roleRepository.findByRoleName(RoleEnum.TEACHER.name());
        Role roleStudent = roleRepository.findByRoleName(RoleEnum.STUDENT.name());
        
        if (roleTeacher == null || roleStudent == null) {
            log.warn("Teacher or Student role not found, skipping classroom creation");
            return;
        }

        // Lấy danh sách giáo viên (sử dụng EntityManager với JOIN FETCH để tránh LazyInitializationException)
        @SuppressWarnings("unchecked")
        List<Account> teachers = entityManager.createQuery(
                "SELECT a FROM Account a JOIN FETCH a.role WHERE a.role.roleName = :roleName AND a.isDeleted = false",
                Account.class)
                .setParameter("roleName", RoleEnum.TEACHER.name())
                .getResultList();

        if (teachers.isEmpty()) {
            log.warn("No teachers found, skipping classroom creation");
            return;
        }

        // Lấy danh sách học sinh (sử dụng EntityManager với JOIN FETCH để tránh LazyInitializationException)
        @SuppressWarnings("unchecked")
        List<Account> students = entityManager.createQuery(
                "SELECT a FROM Account a JOIN FETCH a.role WHERE a.role.roleName = :roleName AND a.isDeleted = false",
                Account.class)
                .setParameter("roleName", RoleEnum.STUDENT.name())
                .getResultList();

        if (students.isEmpty()) {
            log.warn("No students found, skipping classroom creation");
            return;
        }

        // Lấy danh sách khối lớp (6-12)
        List<Grade> grades = gradeRepository.findAll().stream()
                .filter(grade -> !grade.isDeleted() 
                        && grade.getGradeLevel() >= 6 
                        && grade.getGradeLevel() <= 12)
                .sorted((g1, g2) -> Integer.compare(g1.getGradeLevel(), g2.getGradeLevel()))
                .collect(Collectors.toList());

        if (grades.isEmpty()) {
            log.warn("No grades found (6-12), skipping classroom creation");
            return;
        }

        // Xáo trộn danh sách học sinh để phân bổ ngẫu nhiên
        List<Account> shuffledStudents = new ArrayList<>(students);
        Collections.shuffle(shuffledStudents, random);

        int studentIndex = 0;
        int teacherIndex = 0;
        int totalClassrooms = 0;

        // Tạo lớp học cho mỗi khối (6-12), mỗi khối 3 lớp
        for (Grade grade : grades) {
            for (int classNumber = 1; classNumber <= 3; classNumber++) {
                // Chọn giáo viên (phân bổ đều)
                Account teacher = teachers.get(teacherIndex % teachers.size());
                teacherIndex++;

                // Tạo tên lớp: ví dụ "6A1", "6A2", "6A3", "7A1", ...
                String className = grade.getGradeLevel() + "A" + classNumber;

                // Kiểm tra xem lớp đã tồn tại chưa
                boolean classroomExists = classroomRepository.findAll().stream()
                        .anyMatch(c -> className.equals(c.getName()) && !c.isDeleted());

                if (!classroomExists) {
                    // Tạo lớp học
                    Classroom classroom = Classroom.builder()
                            .name(className)
                            .passwordHash(passwordEncoder.encode("123456")) // Mật khẩu mặc định
                            .teacher(teacher)
                            .grade(grade)
                            .maxStudents(20) // Tối đa 20 học sinh
                            .studentsCount(0)
                            .build();
                    classroom.setDeleted(false);
                    classroom.setActive(true);
                    Classroom savedClassroom = classroomRepository.save(classroom);

                    // Phân bổ học sinh vào lớp (10-15 học sinh/lớp)
                    int studentsInClass = 10 + random.nextInt(6); // 10-15 học sinh
                    int actualStudentsAdded = 0;

                    for (int i = 0; i < studentsInClass && studentIndex < shuffledStudents.size(); i++) {
                        Account student = shuffledStudents.get(studentIndex);
                        studentIndex++;

                        // Kiểm tra xem học sinh đã tham gia lớp khác chưa
                        List<ClassEnrollment> existingEnrollments = classEnrollmentRepository.findByStudent_IdAndIsDeletedFalse(student.getId());
                        boolean alreadyEnrolled = existingEnrollments.stream()
                                .anyMatch(enrollment -> enrollment.getStatus() == ClassEnrollmentStatus.ACTIVE
                                        && enrollment.getClassroom() != null
                                        && !enrollment.getClassroom().isDeleted()
                                        && enrollment.getClassroom().isActive());

                        if (!alreadyEnrolled) {
                            // Tạo enrollment
                            ClassEnrollment enrollment = ClassEnrollment.builder()
                                    .classroom(savedClassroom)
                                    .student(student)
                                    .joinedAt(LocalDateTime.now())
                                    .status(ClassEnrollmentStatus.ACTIVE)
                                    .build();
                            enrollment.setDeleted(false);
                            enrollment.setActive(true);
                            classEnrollmentRepository.save(enrollment);
                            actualStudentsAdded++;
                        }
                    }

                    // Cập nhật số lượng học sinh
                    savedClassroom.setStudentsCount(actualStudentsAdded);
                    classroomRepository.save(savedClassroom);

                    totalClassrooms++;
                    log.info("Created classroom: {} with {} students, teacher: {}", 
                            className, actualStudentsAdded, teacher.getUsername());
                }
            }
        }

        log.info("Created {} classrooms across grades 6-12", totalClassrooms);
    }

    private void addSampleWalletTransactions() {
        if (walletTransactionRepository.count() > 0) {
            log.info("Wallet transactions already exist, skipping sample data creation");
            return;
        }

        // Get sample accounts (students and teachers)
        List<Account> students = accountRepository.findByRoleRoleNameAndIsDeletedFalse(RoleEnum.STUDENT.name());
        List<Account> teachers = accountRepository.findByRoleRoleNameAndIsDeletedFalse(RoleEnum.TEACHER.name());
        
        if (students.isEmpty() && teachers.isEmpty()) {
            log.warn("No accounts found to create wallet transactions");
            return;
        }

        List<Account> allAccounts = new ArrayList<>();
        allAccounts.addAll(students);
        allAccounts.addAll(teachers);

        if (allAccounts.isEmpty()) {
            log.warn("No accounts available for wallet transactions");
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        List<WalletTransaction> transactions = new ArrayList<>();

        // Create transactions for the last 2 months (60 days)
        for (int day = 0; day < 60; day++) {
            LocalDateTime transactionDate = now.minusDays(day);
            
            // Create 3-8 transactions per day
            int transactionsPerDay = 3 + random.nextInt(6);
            
            for (int i = 0; i < transactionsPerDay; i++) {
                Account account = allAccounts.get(random.nextInt(allAccounts.size()));
                String transactionType;
                BigDecimal pointsChange = BigDecimal.ZERO;
                Integer tokensChange = 0;
                String description;

                // Random transaction type with weighted probability
                int typeRandom = random.nextInt(100);
                if (typeRandom < 60) {
                    // 60% EARN_POINTS
                    transactionType = "EARN_POINTS";
                    pointsChange = BigDecimal.valueOf(10 + random.nextInt(100)); // 10-110 points
                    description = "Hoàn thành bài tập và nhận điểm thưởng";
                } else if (typeRandom < 85) {
                    // 25% EXCHANGE_POINTS
                    transactionType = "EXCHANGE_POINTS";
                    pointsChange = BigDecimal.valueOf(-(20 + random.nextInt(80))); // -20 to -100 points
                    description = "Đổi điểm lấy phần thưởng";
                } else {
                    // 15% USE_TOKEN
                    transactionType = "USE_TOKEN";
                    tokensChange = -(1 + random.nextInt(5)); // -1 to -5 tokens
                    description = "Sử dụng token để truy cập nội dung premium";
                }

                WalletTransaction transaction = WalletTransaction.builder()
                        .user(account)
                        .transactionType(transactionType)
                        .pointsChange(pointsChange)
                        .tokensChange(tokensChange)
                        .description(description)
                        .build();
                
                // Set created date manually since BaseEntity uses auditing
                transaction.setCreatedAt(transactionDate);
                transaction.setUpdatedAt(transactionDate);
                transaction.setDeleted(false);
                transaction.setActive(true);

                transactions.add(transaction);
            }
        }

        // Save all transactions
        walletTransactionRepository.saveAll(transactions);
        log.info("Created {} wallet transactions for testing revenue report", transactions.size());
    }

//    @Transactional
//    private void addSampleLessonPlans() {
//        if (lessonPlanRepository.count() > 0) {
//            log.info("Lesson plans already exist; skipping sample lesson plan creation");
//            return;
//        }
//
//        List<Lesson> lessons = lessonRepository.findAll();
//        if (lessons.isEmpty()) {
//            log.warn("No lessons found; skipping lesson plan seeding");
//            return;
//        }
//
//        List<Grade> grades = gradeRepository.findAll().stream()
//                .filter(g -> !g.isDeleted() && g.getGradeLevel() >= 10 && g.getGradeLevel() <= 12)
//                .collect(Collectors.toList());
//
//        if (grades.isEmpty()) {
//            log.warn("No grades found; skipping lesson plan seeding");
//            return;
//        }
//
//        Account adminAccount = accountRepository.findByUsername(adminUsername).orElse(null);
//        Long createdById = adminAccount != null ? adminAccount.getId() : null;
//
//        List<LessonPlan> lessonPlans = new ArrayList<>();
//
//        // Sample lesson plan 1: Vợ nhặt - Lớp 12
//        Grade grade12 = grades.stream()
//                .filter(g -> g.getGradeName().equals("Lớp 12"))
//                .findFirst()
//                .orElse(null);
//        if (grade12 != null) {
//            Lesson lessonVoNhat = lessons.stream()
//                    .filter(l -> l.getLessonName() != null && l.getLessonName().contains("Vợ nhặt"))
//                    .findFirst()
//                    .orElse(null);
//            if (lessonVoNhat == null) {
//                lessonVoNhat = lessons.stream()
//                        .filter(l -> l.getGrade() != null && l.getGrade().getGradeId().equals(grade12.getGradeId()))
//                        .findFirst()
//                        .orElse(null);
//            }
//
//            if (lessonVoNhat != null) {
//                LessonPlan plan1 = LessonPlan.builder()
//                        .grade(grade12)
//                        .lesson(lessonVoNhat)
//                        .title("Giáo án: Vợ nhặt - Kim Lân")
//                        .subject("Ngữ văn")
//                        .status(fpt.edugen_be.enums.LessonPlanStatus.PUBLISHED)
//                        .duration(45)
//                        .students(35)
//                        .objectives(List.of(
//                                "HS nêu được hoàn cảnh sáng tác và ý nghĩa nhan đề truyện ngắn Vợ nhặt",
//                                "HS phân tích được giá trị hiện thực và nhân đạo của tác phẩm",
//                                "HS thể hiện sự đồng cảm với số phận con người trong hoàn cảnh khó khăn"
//                        ))
//                        .materials(List.of(
//                                "Sách giáo khoa Ngữ văn lớp 12, tập 2",
//                                "Tranh ảnh về nạn đói năm 1945",
//                                "Máy chiếu, bảng phụ",
//                                "Phiếu học tập"
//                        ))
//                        .activities(List.of(
//                                LessonPlanActivity.builder()
//                                        .uid("act-0")
//                                        .title("Hoạt động 1: Khởi động")
//                                        .description("GV giới thiệu về tác giả Kim Lân và hoàn cảnh sáng tác truyện. HS quan sát tranh ảnh về nạn đói năm 1945, thảo luận nhóm về ý nghĩa nhan đề 'Vợ nhặt'.")
//                                        .duration(5)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.INTRODUCTION)
//                                        .orderIndex(0)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-1")
//                                        .title("Hoạt động 2: Tìm hiểu nội dung tác phẩm")
//                                        .description("GV hướng dẫn HS đọc hiểu văn bản theo nhóm. Phân tích tình huống truyện, nhân vật Tràng, nhân vật Thị. Thảo luận về giá trị hiện thực và nhân đạo. HS trình bày kết quả thảo luận.")
//                                        .duration(30)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.MAIN_ACTIVITY)
//                                        .orderIndex(1)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-2")
//                                        .title("Hoạt động 3: Luyện tập")
//                                        .description("HS làm bài tập trắc nghiệm về nội dung tác phẩm. Viết đoạn văn phân tích một chi tiết nghệ thuật đặc sắc trong truyện. GV quan sát và hỗ trợ HS.")
//                                        .duration(7)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.PRACTICE)
//                                        .orderIndex(2)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-3")
//                                        .title("Hoạt động 4: Đánh giá")
//                                        .description("GV đặt câu hỏi kiểm tra mức độ hiểu bài của HS. HS tự đánh giá quá trình học tập của mình qua phiếu tự đánh giá.")
//                                        .duration(2)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.ASSESSMENT)
//                                        .orderIndex(3)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-4")
//                                        .title("Hoạt động 5: Củng cố - Dặn dò")
//                                        .description("GV tóm tắt lại những nội dung chính của bài học. Giao bài tập về nhà: Viết đoạn văn nghị luận về tình huống truyện trong Vợ nhặt. Chuẩn bị bài mới.")
//                                        .duration(1)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.CONCLUSION)
//                                        .orderIndex(4)
//                                        .build()
//                        ))
//                        .assessmentType(fpt.edugen_be.enums.AssessmentType.FORMATIVE)
//                        .assessmentQuestions(List.of(
//                                "Nêu ý nghĩa nhan đề 'Vợ nhặt' trong truyện ngắn cùng tên của Kim Lân?",
//                                "Phân tích tình huống truyện và vai trò của nó trong việc thể hiện tư tưởng của tác phẩm?"
//                        ))
//                        .assessmentCriteria(List.of(
//                                "Trả lời đúng, đầy đủ nội dung câu hỏi",
//                                "Có dẫn chứng cụ thể từ văn bản",
//                                "Diễn đạt rõ ràng, mạch lạc"
//                        ))
//                        .assessmentPoints(10)
//                        .createdById(createdById)
//                        .build();
//                lessonPlans.add(plan1);
//            }
//        }
//
//        // Sample lesson plan 2: Chí Phèo - Lớp 11
//        Grade grade11 = grades.stream()
//                .filter(g -> g.getGradeName().equals("Lớp 11"))
//                .findFirst()
//                .orElse(null);
//        if (grade11 != null) {
//            Lesson lessonChiPheo = lessons.stream()
//                    .filter(l -> l.getLessonName() != null && l.getLessonName().contains("Chí Phèo"))
//                    .findFirst()
//                    .orElse(null);
//            if (lessonChiPheo == null) {
//                lessonChiPheo = lessons.stream()
//                        .filter(l -> l.getGrade() != null && l.getGrade().getGradeId().equals(grade11.getGradeId()))
//                        .findFirst()
//                        .orElse(null);
//            }
//
//            if (lessonChiPheo != null) {
//                LessonPlan plan2 = LessonPlan.builder()
//                        .grade(grade11)
//                        .lesson(lessonChiPheo)
//                        .title("Giáo án: Chí Phèo - Nam Cao")
//                        .subject("Ngữ văn")
//                        .status(fpt.edugen_be.enums.LessonPlanStatus.PUBLISHED)
//                        .duration(45)
//                        .students(32)
//                        .objectives(List.of(
//                                "HS hiểu được giá trị hiện thực và nhân đạo của tác phẩm Chí Phèo",
//                                "HS phân tích được hình tượng nhân vật Chí Phèo và bi kịch bị cự tuyệt quyền làm người",
//                                "HS nhận thức được giá trị nhân văn sâu sắc của tác phẩm"
//                        ))
//                        .materials(List.of(
//                                "Sách giáo khoa Ngữ văn lớp 11, tập 1",
//                                "Đoạn phim tư liệu về Nam Cao",
//                                "Bảng phụ, máy chiếu",
//                                "Phiếu bài tập"
//                        ))
//                        .activities(List.of(
//                                LessonPlanActivity.builder()
//                                        .uid("act-0")
//                                        .title("Hoạt động 1: Giới thiệu bài học")
//                                        .description("GV giới thiệu về tác giả Nam Cao và sự nghiệp sáng tác. HS quan sát hình ảnh tư liệu, thảo luận về chủ đề của truyện ngắn Chí Phèo.")
//                                        .duration(5)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.INTRODUCTION)
//                                        .orderIndex(0)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-1")
//                                        .title("Hoạt động 2: Phân tích hình tượng nhân vật")
//                                        .description("GV hướng dẫn HS đọc và phân tích văn bản theo từng phần. Tìm hiểu về nhân vật Chí Phèo: lai lịch, quá trình tha hóa, bi kịch bị cự tuyệt. Phân tích nhân vật Thị Nở và ý nghĩa của tình yêu. Thảo luận về giá trị hiện thực và nhân đạo. HS trình bày kết quả phân tích.")
//                                        .duration(28)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.MAIN_ACTIVITY)
//                                        .orderIndex(1)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-2")
//                                        .title("Hoạt động 3: Thực hành")
//                                        .description("HS làm bài tập nhóm: Viết đoạn văn phân tích một chi tiết nghệ thuật đặc sắc. Làm bài tập trắc nghiệm về nội dung và nghệ thuật của tác phẩm.")
//                                        .duration(10)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.PRACTICE)
//                                        .orderIndex(2)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-3")
//                                        .title("Hoạt động 4: Đánh giá")
//                                        .description("GV đặt câu hỏi kiểm tra sự hiểu bài của HS về nội dung và nghệ thuật tác phẩm. HS tự nhận xét về quá trình học tập của mình.")
//                                        .duration(1)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.ASSESSMENT)
//                                        .orderIndex(3)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-4")
//                                        .title("Hoạt động 5: Kết thúc")
//                                        .description("GV hệ thống lại kiến thức trọng tâm của bài. Giao bài tập về nhà: Phân tích bi kịch của nhân vật Chí Phèo. Đọc trước bài mới.")
//                                        .duration(1)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.CONCLUSION)
//                                        .orderIndex(4)
//                                        .build()
//                        ))
//                        .assessmentType(fpt.edugen_be.enums.AssessmentType.FORMATIVE)
//                        .assessmentQuestions(List.of(
//                                "Phân tích quá trình tha hóa của nhân vật Chí Phèo?",
//                                "Giải thích ý nghĩa của bi kịch bị cự tuyệt quyền làm người trong tác phẩm?"
//                        ))
//                        .assessmentCriteria(List.of(
//                                "Hiểu đúng nội dung câu hỏi",
//                                "Phân tích sâu sắc, có dẫn chứng",
//                                "Lập luận chặt chẽ, diễn đạt tốt"
//                        ))
//                        .assessmentPoints(10)
//                        .createdById(createdById)
//                        .build();
//                lessonPlans.add(plan2);
//            }
//        }
//
//        // Sample lesson plan 3: Tuyên ngôn độc lập - Lớp 12
//        if (grade12 != null) {
//            Lesson lessonTuyenNgon = lessons.stream()
//                    .filter(l -> l.getLessonName() != null && (l.getLessonName().contains("Tuyên ngôn") || l.getLessonName().contains("Độc lập")))
//                    .findFirst()
//                    .orElse(null);
//            if (lessonTuyenNgon == null) {
//                lessonTuyenNgon = lessons.stream()
//                        .filter(l -> l.getGrade() != null && l.getGrade().getGradeId().equals(grade12.getGradeId()))
//                        .skip(1)
//                        .findFirst()
//                        .orElse(null);
//            }
//
//            if (lessonTuyenNgon != null) {
//                LessonPlan plan3 = LessonPlan.builder()
//                        .grade(grade12)
//                        .lesson(lessonTuyenNgon)
//                        .title("Giáo án: Tuyên ngôn độc lập - Hồ Chí Minh")
//                        .subject("Ngữ văn")
//                        .status(fpt.edugen_be.enums.LessonPlanStatus.DRAFT)
//                        .duration(45)
//                        .students(40)
//                        .objectives(List.of(
//                                "HS hiểu được hoàn cảnh ra đời và mục đích sáng tác của Tuyên ngôn độc lập",
//                                "HS phân tích được giá trị nội dung và nghệ thuật của tác phẩm",
//                                "HS bồi dưỡng lòng yêu nước và tự hào dân tộc"
//                        ))
//                        .materials(List.of(
//                                "Sách giáo khoa Ngữ văn lớp 12, tập 1",
//                                "Video tư liệu về Cách mạng Tháng Tám 1945",
//                                "Bản đồ Việt Nam, máy chiếu",
//                                "Tài liệu tham khảo"
//                        ))
//                        .activities(List.of(
//                                LessonPlanActivity.builder()
//                                        .uid("act-0")
//                                        .title("Hoạt động 1: Mở đầu")
//                                        .description("GV giới thiệu về hoàn cảnh lịch sử năm 1945 và sự ra đời của bản Tuyên ngôn độc lập. HS xem video tư liệu, thảo luận về ý nghĩa của sự kiện này.")
//                                        .duration(5)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.INTRODUCTION)
//                                        .orderIndex(0)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-1")
//                                        .title("Hoạt động 2: Đọc hiểu văn bản")
//                                        .description("GV hướng dẫn HS đọc diễn cảm văn bản. Phân tích cấu trúc văn bản: cơ sở pháp lý, cơ sở thực tế, lời tuyên bố. Tìm hiểu về nghệ thuật lập luận: sử dụng dẫn chứng, lập luận chặt chẽ, giọng văn hùng hồn. Thảo luận về giá trị tư tưởng và nghệ thuật.")
//                                        .duration(30)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.MAIN_ACTIVITY)
//                                        .orderIndex(1)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-2")
//                                        .title("Hoạt động 3: Luyện tập")
//                                        .description("HS viết đoạn văn phân tích một luận điểm trong văn bản. Thực hành đọc diễn cảm một đoạn văn. Làm bài tập về nghệ thuật lập luận.")
//                                        .duration(8)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.PRACTICE)
//                                        .orderIndex(2)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-3")
//                                        .title("Hoạt động 4: Kiểm tra đánh giá")
//                                        .description("GV kiểm tra sự hiểu bài của HS qua hệ thống câu hỏi. HS tự đánh giá mức độ nắm bài của mình.")
//                                        .duration(1)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.ASSESSMENT)
//                                        .orderIndex(3)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-4")
//                                        .title("Hoạt động 5: Củng cố")
//                                        .description("GV tóm tắt nội dung chính. Giao bài tập: Viết bài văn nghị luận về giá trị của bản Tuyên ngôn độc lập. Chuẩn bị bài tiếp theo.")
//                                        .duration(1)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.CONCLUSION)
//                                        .orderIndex(4)
//                                        .build()
//                        ))
//                        .assessmentType(fpt.edugen_be.enums.AssessmentType.FORMATIVE)
//                        .assessmentQuestions(List.of(
//                                "Trình bày hoàn cảnh ra đời và mục đích sáng tác của Tuyên ngôn độc lập?",
//                                "Phân tích nghệ thuật lập luận trong văn bản Tuyên ngôn độc lập?"
//                        ))
//                        .assessmentCriteria(List.of(
//                                "Trình bày đầy đủ, chính xác",
//                                "Phân tích sâu, có dẫn chứng",
//                                "Diễn đạt rõ ràng, mạch lạc"
//                        ))
//                        .assessmentPoints(10)
//                        .createdById(createdById)
//                        .build();
//                lessonPlans.add(plan3);
//            }
//        }
//
//        // Sample lesson plan 4: Hai đứa trẻ - Lớp 11
//        if (grade11 != null) {
//            Lesson lessonHaiDuaTre = lessons.stream()
//                    .filter(l -> l.getLessonName() != null && (l.getLessonName().contains("Hai đứa trẻ") || l.getLessonName().contains("Hai đứa")))
//                    .findFirst()
//                    .orElse(null);
//            if (lessonHaiDuaTre == null) {
//                lessonHaiDuaTre = lessons.stream()
//                        .filter(l -> l.getGrade() != null && l.getGrade().getGradeId().equals(grade11.getGradeId()))
//                        .skip(1)
//                        .findFirst()
//                        .orElse(null);
//            }
//
//            if (lessonHaiDuaTre != null) {
//                LessonPlan plan4 = LessonPlan.builder()
//                        .grade(grade11)
//                        .lesson(lessonHaiDuaTre)
//                        .title("Giáo án: Hai đứa trẻ - Thạch Lam")
//                        .subject("Ngữ văn")
//                        .status(fpt.edugen_be.enums.LessonPlanStatus.PUBLISHED)
//                        .duration(45)
//                        .students(30)
//                        .objectives(List.of(
//                                "HS cảm nhận được bức tranh phố huyện nghèo và cuộc sống con người nơi đây",
//                                "HS phân tích được tâm trạng của nhân vật Liên và ý nghĩa của hình ảnh chuyến tàu đêm",
//                                "HS hiểu được giá trị nhân đạo và nghệ thuật của truyện ngắn"
//                        ))
//                        .materials(List.of(
//                                "Sách giáo khoa Ngữ văn lớp 11, tập 1",
//                                "Tranh minh họa về phố huyện",
//                                "Máy chiếu, bảng phụ",
//                                "Bài đọc thêm"
//                        ))
//                        .activities(List.of(
//                                LessonPlanActivity.builder()
//                                        .uid("act-0")
//                                        .title("Hoạt động 1: Khởi động")
//                                        .description("GV giới thiệu về tác giả Thạch Lam và phong cách sáng tác. HS quan sát tranh, thảo luận về không gian và thời gian trong truyện.")
//                                        .duration(5)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.INTRODUCTION)
//                                        .orderIndex(0)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-1")
//                                        .title("Hoạt động 2: Phân tích tác phẩm")
//                                        .description("GV hướng dẫn HS đọc hiểu văn bản. Phân tích bức tranh phố huyện: không gian, thời gian, con người. Tìm hiểu về nhân vật Liên: tâm trạng, suy nghĩ. Phân tích ý nghĩa của hình ảnh chuyến tàu đêm. Thảo luận về giá trị nhân đạo và nghệ thuật.")
//                                        .duration(28)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.MAIN_ACTIVITY)
//                                        .orderIndex(1)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-2")
//                                        .title("Hoạt động 3: Thực hành")
//                                        .description("HS viết đoạn văn cảm nhận về một chi tiết nghệ thuật trong truyện. Làm bài tập về nghệ thuật miêu tả tâm trạng nhân vật.")
//                                        .duration(10)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.PRACTICE)
//                                        .orderIndex(2)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-3")
//                                        .title("Hoạt động 4: Đánh giá")
//                                        .description("GV kiểm tra sự hiểu bài của HS. HS tự đánh giá quá trình học tập.")
//                                        .duration(1)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.ASSESSMENT)
//                                        .orderIndex(3)
//                                        .build(),
//                                LessonPlanActivity.builder()
//                                        .uid("act-4")
//                                        .title("Hoạt động 5: Kết thúc")
//                                        .description("GV tóm tắt nội dung chính. Giao bài tập về nhà: Phân tích ý nghĩa của hình ảnh chuyến tàu đêm. Đọc thêm các truyện ngắn khác của Thạch Lam.")
//                                        .duration(1)
//                                        .type(fpt.edugen_be.enums.LessonActivityType.CONCLUSION)
//                                        .orderIndex(4)
//                                        .build()
//                        ))
//                        .assessmentType(fpt.edugen_be.enums.AssessmentType.FORMATIVE)
//                        .assessmentQuestions(List.of(
//                                "Phân tích bức tranh phố huyện trong truyện ngắn Hai đứa trẻ?",
//                                "Giải thích ý nghĩa của hình ảnh chuyến tàu đêm đối với nhân vật Liên?"
//                        ))
//                        .assessmentCriteria(List.of(
//                                "Phân tích đúng, đủ nội dung",
//                                "Có dẫn chứng từ văn bản",
//                                "Diễn đạt rõ ràng, có cảm xúc"
//                        ))
//                        .assessmentPoints(10)
//                        .createdById(createdById)
//                        .build();
//                lessonPlans.add(plan4);
//            }
//        }
//
//        if (!lessonPlans.isEmpty()) {
//            lessonPlanRepository.saveAll(lessonPlans);
//            log.info("Created {} sample lesson plans", lessonPlans.size());
//        } else {
//            log.warn("No lesson plans created; no matching lessons found");
//        }
//    }
}

