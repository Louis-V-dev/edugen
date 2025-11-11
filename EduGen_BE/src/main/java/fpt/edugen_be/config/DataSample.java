package fpt.edugen_be.config;

import fpt.edugen_be.entity.*;
import fpt.edugen_be.enums.CurriculumStatus;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.enums.SkillEnums;
import fpt.edugen_be.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Slf4j
@Component
public class DataSample implements CommandLineRunner {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private LevelRepository levelRepository;

    @Autowired
    private LessonRepository lessonRepository;

    @Autowired
    private MatrixRepository matrixRepository;

    @Autowired
    private MatrixDetailRepository matrixDetailRepository;

    @Autowired
    private QuestionTypeRepository questionTypeRepository;

    @Autowired
    private CurriculumRepository curriculumRepository;

    @Autowired
    private CurriculumSemesterRepository curriculumSemesterRepository;

    @Autowired
    private SkillRepository skillRepository;

    @Autowired
    private TopicRepository topicRepository;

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
        addQuestionTypes();
        addTopicsAndLessons();
        addMatrices();
        addMatrixDetails();
    }

    private void addAccount() {
        Role roleAdmin = roleRepository.findByRoleName(RoleEnum.ADMIN.name());
        if (roleAdmin != null) {
            Account account = Account
                    .builder().email("admin@gmail.com")
                    .username(adminUsername)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(roleAdmin)
                    .build();
            if (accountRepository.findByUsername(adminUsername) == null) {
                log.info("Admin account created");
                accountRepository.save(account);
            }
        }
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
            
            Skill listening = Skill.builder()
                    .name(SkillEnums.LISTENING.name())
                    .displayName("Nghe")
                    .displayOrder(3)
                    .build();
            listening.setDeleted(false);
            listening.setActive(true);
            
            Skill speaking = Skill.builder()
                    .name(SkillEnums.SPEAKING.name())
                    .displayName("Nói")
                    .displayOrder(4)
                    .build();
            speaking.setDeleted(false);
            speaking.setActive(true);
            
            skillRepository.save(reading);
            skillRepository.save(writing);
            skillRepository.save(listening);
            skillRepository.save(speaking);
            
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
            Level easy = Level.builder()
                    .name("Nhận biết")
                    .displayOrder(1)
                    .build();
            easy.setDeleted(false);
            easy.setActive(true);
            
            Level medium = Level.builder()
                    .name("Thông hiểu")
                    .displayOrder(2)
                    .build();
            medium.setDeleted(false);
            medium.setActive(true);
            
            Level hard = Level.builder()
                    .name("Vận dụng")
                    .displayOrder(3)
                    .build();
            hard.setDeleted(false);
            hard.setActive(true);
            
            Level expert = Level.builder()
                    .name("Vận dụng cao")
                    .displayOrder(4)
                    .build();
            expert.setDeleted(false);
            expert.setActive(true);

            levelRepository.save(easy);
            levelRepository.save(medium);
            levelRepository.save(hard);
            levelRepository.save(expert);
        }
    }

    private void addQuestionTypes() {
        if (questionTypeRepository.count() == 0) {
            QuestionType multipleChoice = QuestionType.builder()
                    .name("MULTIPLE_CHOICE")
                    .displayName("Trắc nghiệm")
                    .description("Câu hỏi trắc nghiệm với nhiều lựa chọn, chỉ có một hoặc nhiều đáp án đúng")
                    .displayOrder(1)
                    .build();
            multipleChoice.setDeleted(false);
            multipleChoice.setActive(true);
            
            QuestionType essay = QuestionType.builder()
                    .name("ESSAY")
                    .displayName("Tự luận")
                    .description("Câu hỏi tự luận, học sinh cần viết câu trả lời chi tiết")
                    .displayOrder(2)
                    .build();
            essay.setDeleted(false);
            essay.setActive(true);

            questionTypeRepository.save(multipleChoice);
            questionTypeRepository.save(essay);
        }
    }

    private void addTopicsAndLessons() {
        if (topicRepository.count() == 0) {
            log.info("Initializing Topics and Lessons...");
            
            // Tạo Topics và Lessons cho lớp 10 (chi tiết theo sách giáo khoa)
            createTopicsAndLessonsForGrade10();
            
            // Tạo Lessons đơn giản cho các lớp khác
            createSimpleLessonsForOtherGrades();
        }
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

        log.info("Topics and Lessons created for Grade 10");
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

    private void createSimpleLessonsForOtherGrades() {
        // Lớp 6
        createLessonsForGrade("Lớp 6", new String[] {
                "Truyện cổ tích", "Thần thoại về người anh hùng", "Văn bản tự sự",
                "Văn bản thông tin", "Truyện kể", "Văn bản miêu tả",
                "Thơ về quê hương", "Truyện ngụ ngôn", "Văn bản biểu cảm",
                "Tục ngữ - Ca dao", "Văn bản giới thiệu", "Thơ thiếu nhi",
                "Truyện truyền thuyết", "Văn bản hướng dẫn", "Kể chuyện về gia đình",
                "Thơ về thiên nhiên", "Truyện cổ dân gian", "Văn bản mô tả sự vật",
                "Ca dao Việt Nam", "Văn bản kể về kỷ niệm"
        });

        // Lớp 7
        createLessonsForGrade("Lớp 7", new String[] {
                "Văn bản tự sự về người", "Thơ về thiên nhiên", "Văn bản thuyết minh",
                "Truyện dân gian", "Kịch", "Văn bản nghị luận đơn giản",
                "Thơ tứ tuyệt", "Truyện cười dân gian", "Văn bản biểu cảm",
                "Thành ngữ - Tục ngữ", "Văn bản giới thiệu sách", "Thơ về tình cảm gia đình",
                "Truyện ngắn thiếu nhi", "Văn bản thuyết minh về hiện tượng", "Viết thư",
                "Thơ ca ngợi thiên nhiên", "Kịch ngắn", "Văn bản tự sự về sự kiện",
                "Ca dao về lao động", "Nghị luận về đạo đức"
        });

        // Lớp 8
        createLessonsForGrade("Lớp 8", new String[] {
                "Văn bản tự sự về sự kiện", "Thơ Đường luật", "Văn bản nghị luận",
                "Văn bản thuyết minh về sự vật", "Tiểu thuyết", "Kịch hiện đại",
                "Thơ lục bát", "Truyện ngắn", "Văn bản biểu cảm",
                "Phong cách ngôn ngữ", "Văn bản công vụ - Đơn từ", "Thơ về quê hương đất nước",
                "Truyện ngắn về tuổi học trò", "Văn bản nghị luận xã hội", "Kịch lịch sử",
                "Thơ hiện đại Việt Nam", "Văn xuôi tự sự", "Nghị luận văn học",
                "Thơ ca ngợi anh hùng", "Văn bản báo chí"
        });

        // Lớp 9
        createLessonsForGrade("Lớp 9", new String[] {
                "Văn học dân gian Việt Nam", "Thơ hiện đại Việt Nam", "Văn bản nghị luận xã hội",
                "Truyện ngắn Việt Nam hiện đại", "Kịch Việt Nam", "Thơ trung đại Việt Nam",
                "Văn xuôi nghị luận", "Tiểu thuyết hiện đại", "Nghệ thuật nói chuyện",
                "Nghệ thuật viết bài văn nghị luận", "Truyện Kiều - Nguyễn Du", "Thơ Hồ Chí Minh",
                "Truyện ngắn Nam Cao", "Văn bản nghị luận văn học", "Kịch Lưu Quang Vũ",
                "Thơ Xuân Diệu", "Tiểu thuyết Ngô Tất Tố", "Văn xuôi trữ tình",
                "Thơ Tố Hữu", "Nghị luận về vấn đề xã hội"
        });

        // Lớp 10 - ĐÃ TẠO CHI TIẾT Ở TRÊN
        // Skip lớp 10 vì đã tạo Topics và Lessons chi tiết

        // Lớp 11
        createLessonsForGrade("Lớp 11", new String[] {
                "Văn học dân gian Việt Nam", "Thơ văn lãng mạn Việt Nam", "Văn học hiện thực Việt Nam",
                "Truyện ngắn hiện đại", "Tiểu thuyết Việt Nam", "Kịch văn Việt Nam",
                "Thơ hiện đại Việt Nam", "Nghị luận văn học", "Văn xuôi trữ tình",
                "Báo chí - Tạp chí", "Truyện Kiều - Phân tích chuyên sâu", "Thơ Nguyễn Bính",
                "Truyện ngắn Thạch Lam", "Văn bản nghị luận phê bình", "Kịch Nguyễn Huy Tưởng",
                "Thơ Hoàng Cầm", "Tiểu thuyết Tô Hoài", "Văn xuôi Nam Cao",
                "Thơ Quang Dũng", "Nghị luận về văn hóa"
        });

        // Lớp 12
        createLessonsForGrade("Lớp 12", new String[] {
                "Văn học Việt Nam từ 1945 đến 1975", "Thơ ca kháng chiến", "Văn học miền Nam trước 1975",
                "Truyện ngắn đương đại", "Tiểu thuyết chiến tranh", "Hồi ký - Tự truyện",
                "Thơ ca đương đại", "Kịch đương đại", "Văn học sau 1975",
                "Nghị luận văn học - xã hội", "Số đỏ - Vũ Trọng Phụng", "Thơ Xuân Diệu thời kỳ mới",
                "Truyện ngắn Nguyễn Minh Châu", "Văn bản nghị luận phê bình văn học", "Kịch Lưu Quang Vũ",
                "Thơ Nguyễn Duy", "Tiểu thuyết Bảo Ninh", "Hồi ký Tô Hoài",
                "Thơ Hữu Thỉnh", "Nghị luận về thời đại"
        });
    }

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

    private void addMatrices() {
        if (matrixRepository.count() == 0) {
            Grade grade10 = gradeRepository.findAll().stream()
                    .filter(g -> g.getGradeName().equals("Lớp 10"))
                    .findFirst()
                    .orElse(null);

            if (grade10 != null) {
                Matrix matrix = Matrix.builder()
                        .grade(grade10)
                        .name("Ma trận đề kiểm tra định kỳ môn Ngữ văn lớp 10 - Học kỳ 1")
                        .totalQuestions(30)
                        .build();
                matrix.setDeleted(false);
                matrix.setActive(true);
                matrixRepository.save(matrix);
                log.info("Matrix created for Grade 10");
            }
        }
    }

    private void addMatrixDetails() {
        if (matrixDetailRepository.count() == 0) {
            Matrix matrix = matrixRepository.findAll().stream().findFirst().orElse(null);
            
            if (matrix == null) {
                log.warn("No matrix found to create matrix details");
                return;
            }

            // Lấy các topics của lớp 10 học kỳ 1
            Grade grade10 = gradeRepository.findAll().stream()
                    .filter(g -> g.getGradeName().equals("Lớp 10"))
                    .findFirst()
                    .orElse(null);

            if (grade10 == null) {
                log.warn("Grade 10 not found");
                return;
            }

            // Tìm curriculum của lớp 10
            Curriculum curriculum = curriculumRepository.findByGradeGradeIdAndIsDeletedFalse(grade10.getGradeId())
                    .stream()
                    .findFirst()
                    .orElse(null);

            if (curriculum == null) {
                log.warn("No curriculum found for grade 10");
                return;
            }

            // Tìm học kỳ 1
            CurriculumSemester semester1 = curriculumSemesterRepository
                    .findByCurriculumIdAndSemesterNumberAndIsDeletedFalse(curriculum.getId(), 1)
                    .orElse(null);

            if (semester1 == null) {
                log.warn("No semester 1 found");
                return;
            }

            // Lấy 4 topics đầu của học kỳ 1
            java.util.List<Topic> topics = topicRepository
                    .findByIsDeletedFalseAndCurriculumSemester_IdOrderByTopicOrder(semester1.getId());

            if (topics.size() < 4) {
                log.warn("Not enough topics found for semester 1");
                return;
            }

            // Lấy levels và skills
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

            QuestionType tracNghiem = questionTypeRepository.findAll().stream()
                    .filter(qt -> "MULTIPLE_CHOICE".equals(qt.getName()))
                    .findFirst()
                    .orElse(null);
            QuestionType tuLuan = questionTypeRepository.findAll().stream()
                    .filter(qt -> "ESSAY".equals(qt.getName()))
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
                tracNghiem == null || tuLuan == null || docSkill == null || vietSkill == null) {
                log.warn("Missing required data for matrix details");
                return;
            }

            // Tạo MatrixDetails cho 4 topics đầu (Học kỳ 1)
            // Topic 1: Tạo lập thế giới (Thần thoại)
            Topic topic1 = topics.get(0);
            createMatrixDetail(matrix, topic1, docSkill, nhanBiet, tracNghiem, 4);
            createMatrixDetail(matrix, topic1, docSkill, thongHieu, tracNghiem, 3);
            createMatrixDetail(matrix, topic1, docSkill, thongHieu, tuLuan, 1);
            createMatrixDetail(matrix, topic1, docSkill, vanDung, tuLuan, 1);
            createMatrixDetail(matrix, topic1, docSkill, vanDungCao, tuLuan, 1);

            // Topic 2: Sống cùng kỉ tíc của cộng đồng (Sử thi)
            Topic topic2 = topics.get(1);
            createMatrixDetail(matrix, topic2, docSkill, nhanBiet, tracNghiem, 3);
            createMatrixDetail(matrix, topic2, docSkill, thongHieu, tracNghiem, 2);

            // Topic 3: Giao cảm với thiên nhiên (Thơ)
            Topic topic3 = topics.get(2);
            createMatrixDetail(matrix, topic3, docSkill, nhanBiet, tracNghiem, 3);
            createMatrixDetail(matrix, topic3, docSkill, thongHieu, tracNghiem, 2);
            createMatrixDetail(matrix, topic3, docSkill, vanDung, tuLuan, 1);

            // Topic 4: Những di sản văn hóa
            Topic topic4 = topics.get(3);
            createMatrixDetail(matrix, topic4, docSkill, nhanBiet, tracNghiem, 2);
            createMatrixDetail(matrix, topic4, docSkill, thongHieu, tracNghiem, 3);

            // Phần VIẾT (1 trong 4 đề tự chọn)
            createMatrixDetail(matrix, topic1, vietSkill, thongHieu, tuLuan, 1);
            createMatrixDetail(matrix, topic2, vietSkill, vanDung, tuLuan, 1);
            createMatrixDetail(matrix, topic3, vietSkill, vanDung, tuLuan, 1);
            createMatrixDetail(matrix, topic4, vietSkill, thongHieu, tuLuan, 1);

            log.info("Matrix details created successfully - Total: 16 details");
        }
    }

    private void createMatrixDetail(Matrix matrix, Topic topic, Skill skill,
                                   Level level, QuestionType questionType,
                                   int quantity) {
        MatrixDetail detail = MatrixDetail.builder()
                .matrix(matrix)
                .topic(topic)
                .skill(skill)
                .level(level)
                .questionType(questionType)
                .quantity(quantity)
                .build();
        detail.setDeleted(false);
        detail.setActive(true);
        matrixDetailRepository.save(detail);
    }
}

