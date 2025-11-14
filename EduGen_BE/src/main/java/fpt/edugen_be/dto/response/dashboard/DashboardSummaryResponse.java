package fpt.edugen_be.dto.response.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.io.Serializable;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardSummaryResponse implements Serializable {
    // Existing fields
    private long totalLessonPlans;
    private long totalQuestions;
    private int activeUsers;
    private double completionRate;
    
    // Content Management
    private long totalGrades;
    private long totalTopics;
    private long totalClassrooms;
    private long totalCurriculums;
    private long totalLevels;
    private long totalMatrices;
    private long totalMatrixDetails;
    private long totalExams;
    private long totalPassages;
    private long totalLessons;
    
    // User Management
    private long totalTeachers;
    private long totalStudents;
    
    // Transaction & Activity
    private long totalWalletTransactions;
    private long totalExamAttempts;
    private long totalStudentAnswers;
}

