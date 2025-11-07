package fpt.edugen_be.config;

import fpt.edugen_be.entity.*;
import fpt.edugen_be.enums.RoleEnum;
import fpt.edugen_be.repository.*;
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
        addGrades();
        addCurriculums();
        addLevels();
        addQuestionTypes();
        addLessons();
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
                        .status(fpt.edugen_be.enums.CurriculumStatus.ACTIVE)
                        .build();
                curriculum.setDeleted(false);
                curriculum.setActive(true);
                Curriculum savedCurriculum = curriculumRepository.save(curriculum);

                // Tạo 2 học kỳ cho mỗi curriculum
                CurriculumSemester semester1 = CurriculumSemester.builder()
                        .curriculum(savedCurriculum)
                        .semesterNumber(1)
                        .semesterName("Học kỳ 1")
                        .totalPeriods(50)
                        .build();
                semester1.setDeleted(false);
                semester1.setActive(true);

                CurriculumSemester semester2 = CurriculumSemester.builder()
                        .curriculum(savedCurriculum)
                        .semesterNumber(2)
                        .semesterName("Học kỳ 2")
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

    private void addLessons() {
        if (lessonRepository.count() == 0) {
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

            // Lớp 10
            createLessonsForGrade("Lớp 10", new String[] {
                    "Văn bản truyền thông", "Văn bản nghị luận xã hội", "Văn học trung đại Việt Nam",
                    "Thơ ca hiện đại Việt Nam", "Truyện ngắn Việt Nam", "Kịch Việt Nam",
                    "Nghị luận văn học", "Thơ Đường Việt Nam", "Văn xuôi tự sự hiện đại",
                    "Văn bản công vụ", "Chiến thắng Bạch Đằng", "Thơ Nguyễn Trãi",
                    "Truyện ngắn Nguyễn Huy Tưởng", "Văn bản nghị luận về văn học", "Kịch Nguyễn Huy Tưởng",
                    "Thơ Hàn Mặc Tử", "Tiểu thuyết Vũ Trọng Phụng", "Văn xuôi hiện đại",
                    "Thơ Chế Lan Viên", "Nghị luận về giáo dục"
            });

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
                        .name("Ma trận đề kiểm tra giữa kỳ I - Ngữ Văn 10")
                        .totalQuestions(25)
                        .build();

                matrixRepository.save(matrix);
            }
        }
    }

    private void addMatrixDetails() {
        if (matrixDetailRepository.count() == 0) {
            Matrix matrix = matrixRepository.findAll().stream().findFirst().orElse(null);
            Lesson lesson1 = lessonRepository.findAll().stream()
                    .filter(l -> l.getLessonOrder() != null && l.getLessonOrder() == 1)
                    .findFirst()
                    .orElse(null);
            Level easy = levelRepository.findAll().stream()
                    .filter(l -> l.getName().equals("Nhận biết"))
                    .findFirst()
                    .orElse(null);
            Level medium = levelRepository.findAll().stream()
                    .filter(l -> l.getName().equals("Thông hiểu"))
                    .findFirst()
                    .orElse(null);

            if (matrix != null && lesson1 != null && easy != null && medium != null) {
                MatrixDetail detail1 = MatrixDetail.builder()
                        .matrix(matrix)
                        .lesson(lesson1)
                        .level(easy)
                        .quantity(5)
                        .build();
                
                MatrixDetail detail2 = MatrixDetail.builder()
                        .matrix(matrix)
                        .lesson(lesson1)
                        .level(medium)
                        .quantity(3)
                        .build();

                matrixDetailRepository.save(detail1);
                matrixDetailRepository.save(detail2);
            }
        }
    }

}
