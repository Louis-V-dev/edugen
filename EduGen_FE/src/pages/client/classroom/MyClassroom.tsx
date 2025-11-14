import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, Users, FileText, CheckCircle2, XCircle, ChevronRight, ArrowLeft, Clock, EyeOff } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';

// Hardcoded classrooms data - danh sách các lớp học
const HARDCODED_CLASSROOMS = [
  {
    id: 1,
    name: 'Lớp 10A1 - Văn học',
    gradeName: 'Lớp 10',
    teacherName: 'Cô Nguyễn Thị Lan',
    studentsCount: 35,
    description: 'Lớp học Văn học lớp 10 - Học kỳ 1',
  },
  {
    id: 2,
    name: 'Lớp 11B2 - Toán học',
    gradeName: 'Lớp 11',
    teacherName: 'Thầy Trần Văn Minh',
    studentsCount: 32,
    description: 'Lớp học Toán học lớp 11 - Học kỳ 1',
  },
];

// Hardcoded exams data - danh sách bài kiểm tra đã nộp (theo classroomId)
const HARDCODED_EXAMS: Record<number, Array<{
  id: number;
  name: string;
  description: string;
  totalPoints: number;
  durationMinutes: number;
  assessmentType: string;
  assessmentTypeLabel: string;
  submittedAt: string;
  gradedAt: string | null; // null nếu chưa chấm
  isScoreHidden?: boolean; // true nếu giáo viên ẩn điểm
}>> = {
  1: [
    {
      id: 1,
      name: 'Kiểm tra 1 tiết: Văn học trung đại',
      description: 'Đề thi kiểm tra kiến thức về văn học trung đại Việt Nam',
      totalPoints: 100,
      durationMinutes: 45,
      assessmentType: 'PERIOD',
      assessmentTypeLabel: 'Kiểm tra 1 tiết',
      submittedAt: '2025-01-15T10:30:00',
      gradedAt: '2025-01-16T14:20:00',
      isScoreHidden: false,
    },
    {
      id: 2,
      name: 'Kiểm tra 15 phút: Thơ Đường',
      description: 'Đề thi kiểm tra kiến thức về thơ Đường luật',
      totalPoints: 50,
      durationMinutes: 15,
      assessmentType: 'FIFTEEN_MINUTE',
      assessmentTypeLabel: 'Kiểm tra 15 phút',
      submittedAt: '2025-01-10T08:00:00',
      gradedAt: '2025-01-10T16:00:00',
      isScoreHidden: false,
    },
    {
      id: 3,
      name: 'Kiểm tra 1 tiết: Văn học hiện đại',
      description: 'Đề thi kiểm tra kiến thức về văn học hiện đại Việt Nam',
      totalPoints: 100,
      durationMinutes: 45,
      assessmentType: 'PERIOD',
      assessmentTypeLabel: 'Kiểm tra 1 tiết',
      submittedAt: '2025-01-20T10:30:00',
      gradedAt: '2025-01-21T14:20:00',
      isScoreHidden: true, // Giáo viên ẩn điểm
    },
    {
      id: 4,
      name: 'Kiểm tra 15 phút: Truyện ngắn',
      description: 'Đề thi kiểm tra kiến thức về truyện ngắn Việt Nam',
      totalPoints: 50,
      durationMinutes: 15,
      assessmentType: 'FIFTEEN_MINUTE',
      assessmentTypeLabel: 'Kiểm tra 15 phút',
      submittedAt: '2025-01-22T08:00:00',
      gradedAt: null, // Chưa chấm
      isScoreHidden: false,
    },
  ],
  2: [
    {
      id: 5,
      name: 'Kiểm tra 1 tiết: Đại số',
      description: 'Đề thi kiểm tra kiến thức về đại số lớp 11',
      totalPoints: 100,
      durationMinutes: 45,
      assessmentType: 'PERIOD',
      assessmentTypeLabel: 'Kiểm tra 1 tiết',
      submittedAt: '2025-01-14T09:00:00',
      gradedAt: '2025-01-15T10:00:00',
      isScoreHidden: false,
    },
  ],
};

// Hardcoded questions - dùng lại từ ExamTaking.tsx
interface QuestionOption {
  value: string;
  label: string;
  isCorrect?: boolean;
}

interface QuestionData {
  id: number;
  questionText: string;
  points: number;
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'ESSAY';
  displayOrder: number;
  skill: {
    id: number;
    name: string;
    displayName: string;
  };
  requiredAnswers?: number;
  options?: QuestionOption[];
}

const HARDCODED_QUESTIONS: QuestionData[] = [
  {
    id: 1,
    questionText: 'Theo bài đọc, "Truyện Kiều" của Nguyễn Du được sáng tác vào thời kỳ nào?',
    points: 10,
    questionType: 'SINGLE_CHOICE',
    displayOrder: 1,
    skill: { id: 1, name: 'READING', displayName: 'Đọc' },
    options: [
      { value: 'A', label: 'A. Thế kỷ XVIII', isCorrect: false },
      { value: 'B', label: 'B. Đầu thế kỷ XIX', isCorrect: true },
      { value: 'C', label: 'C. Cuối thế kỷ XIX', isCorrect: false },
      { value: 'D', label: 'D. Thế kỷ XX', isCorrect: false },
    ],
  },
  {
    id: 2,
    questionText: 'Theo bài đọc, chọn các tác phẩm được đề cập trong văn học trung đại Việt Nam:',
    points: 20,
    questionType: 'MULTIPLE_CHOICE',
    requiredAnswers: 3,
    displayOrder: 2,
    skill: { id: 1, name: 'READING', displayName: 'Đọc' },
    options: [
      { value: 'A', label: 'A. Truyện Kiều', isCorrect: true },
      { value: 'B', label: 'B. Chinh phụ ngâm', isCorrect: true },
      { value: 'C', label: 'C. Cung oán ngâm khúc', isCorrect: true },
      { value: 'D', label: 'D. Hoàng Lê nhất thống chí', isCorrect: true },
    ],
  },
  {
    id: 3,
    questionText: 'Dựa vào bài đọc, em hãy phân tích giá trị nhân đạo trong "Truyện Kiều" của Nguyễn Du.',
    points: 20,
    questionType: 'ESSAY',
    displayOrder: 3,
    skill: { id: 2, name: 'UNDERSTANDING', displayName: 'Hiểu' },
  },
  {
    id: 4,
    questionText: 'Theo bài đọc, Nguyễn Du đã "Việt hóa" tác phẩm như thế nào? Em hãy giải thích ý nghĩa của việc Việt hóa này.',
    points: 15,
    questionType: 'ESSAY',
    displayOrder: 4,
    skill: { id: 2, name: 'UNDERSTANDING', displayName: 'Hiểu' },
  },
  {
    id: 5,
    questionText: 'Dựa vào bài đọc, em hãy viết một đoạn văn trình bày suy nghĩ về số phận người phụ nữ trong "Truyện Kiều" được phản ánh qua nhân vật Thúy Kiều.',
    points: 25,
    questionType: 'ESSAY',
    displayOrder: 5,
    skill: { id: 3, name: 'WRITING', displayName: 'Viết' },
  },
  {
    id: 6,
    questionText: 'Theo bài đọc, văn học trung đại Việt Nam "chịu ảnh hưởng sâu sắc của văn hóa Trung Hoa nhưng vẫn giữ được bản sắc dân tộc riêng biệt". Em hãy viết một bài văn nghị luận làm rõ nhận định này.',
    points: 30,
    questionType: 'ESSAY',
    displayOrder: 6,
    skill: { id: 3, name: 'WRITING', displayName: 'Viết' },
  },
];

// Hardcoded student answers
const HARDCODED_STUDENT_ANSWERS: Record<number, string | string[]> = {
  1: 'B', // Đúng
  2: ['A', 'B', 'C'], // Đúng (chọn 3/4, thiếu D)
  3: 'Giá trị nhân đạo trong "Truyện Kiều" thể hiện qua việc Nguyễn Du đồng cảm với số phận người phụ nữ, phê phán xã hội phong kiến bất công.',
  4: 'Nguyễn Du đã Việt hóa tác phẩm bằng cách sử dụng ngôn ngữ dân tộc, thể thơ lục bát, và thêm những giá trị văn hóa Việt Nam vào cốt truyện.',
  5: `Thúy Kiều là nhân vật phản ánh số phận bi kịch của người phụ nữ trong xã hội phong kiến, phải hy sinh tình yêu và hạnh phúc cá nhân vì gia đình. 

Nhân vật Thúy Kiều trong "Truyện Kiều" của Nguyễn Du là một hình tượng tiêu biểu cho số phận người phụ nữ trong xã hội phong kiến Việt Nam. Từ một cô gái tài sắc vẹn toàn, Kiều phải trải qua biết bao đau khổ, từ việc bán mình chuộc cha đến những năm tháng lưu lạc, bị đọa đày.

Số phận của Kiều không chỉ là số phận cá nhân mà còn là số phận của cả một tầng lớp phụ nữ trong xã hội cũ. Họ không có quyền tự quyết định cuộc đời mình, phải phụ thuộc vào gia đình, vào xã hội. Kiều phải hy sinh tình yêu với Kim Trọng, phải bán mình để cứu gia đình, phải chịu đựng những đau khổ về thể xác lẫn tinh thần.

Tuy nhiên, qua nhân vật Thúy Kiều, Nguyễn Du không chỉ phản ánh số phận bi kịch mà còn thể hiện sự đồng cảm, thương xót với những người phụ nữ bất hạnh. Ông ca ngợi phẩm chất cao đẹp của Kiều, sự kiên cường, nhân hậu của cô dù trong hoàn cảnh khó khăn nhất.

Bài học từ số phận Thúy Kiều cho thấy giá trị nhân đạo sâu sắc của tác phẩm, đồng thời cũng là lời tố cáo mạnh mẽ đối với xã hội phong kiến bất công, nơi mà người phụ nữ không có quyền tự quyết định số phận của mình.`,
  6: `Văn học trung đại Việt Nam chịu ảnh hưởng sâu sắc của văn hóa Trung Hoa về mặt hình thức và đề tài, nhưng vẫn giữ được bản sắc dân tộc qua cách thể hiện và tư tưởng.

Văn học trung đại Việt Nam (từ thế kỷ X đến thế kỷ XIX) là một giai đoạn văn học đặc biệt, chịu ảnh hưởng sâu sắc của văn hóa Trung Hoa nhưng vẫn giữ được bản sắc dân tộc riêng biệt. Điều này được thể hiện rõ nét qua nhiều khía cạnh.

Về mặt hình thức, văn học trung đại Việt Nam tiếp thu nhiều thể loại từ Trung Quốc như thơ Đường luật, phú, từ, nhưng các tác giả Việt Nam đã sáng tạo và Việt hóa chúng. Ví dụ, Nguyễn Du đã sử dụng thể thơ lục bát - một thể thơ thuần Việt - để viết "Truyện Kiều", dù cốt truyện gốc là từ Trung Quốc.

Về mặt đề tài, nhiều tác phẩm văn học trung đại Việt Nam lấy cảm hứng từ văn học Trung Quốc, nhưng các tác giả đã Việt hóa chúng bằng cách đưa vào những yếu tố văn hóa, phong tục, tư tưởng của dân tộc Việt Nam. "Truyện Kiều" là một ví dụ điển hình - dù dựa trên "Kim Vân Kiều truyện" của Trung Quốc, nhưng Nguyễn Du đã biến nó thành một kiệt tác văn học Việt Nam với giá trị nhân đạo sâu sắc.

Về mặt tư tưởng, văn học trung đại Việt Nam thể hiện tinh thần dân tộc, lòng yêu nước, thương dân. Các tác phẩm như "Bình Ngô đại cáo" của Nguyễn Trãi, "Hịch tướng sĩ" của Trần Quốc Tuấn đều thể hiện tinh thần độc lập dân tộc, không phụ thuộc vào tư tưởng ngoại lai.

Như vậy, văn học trung đại Việt Nam đã thành công trong việc tiếp thu tinh hoa văn hóa Trung Hoa nhưng vẫn giữ được bản sắc dân tộc, tạo nên một nền văn học độc đáo, phong phú, góp phần quan trọng vào kho tàng văn học dân tộc.`,
};

// Hardcoded grading results
interface GradingResult {
  questionId: number;
  score: number; // Điểm đạt được
  maxScore: number; // Điểm tối đa
  isCorrect?: boolean; // Cho trắc nghiệm
  teacherComment?: string; // Nhận xét của giáo viên (cho tự luận)
}

const HARDCODED_GRADING_RESULTS: Record<number, GradingResult> = {
  1: { questionId: 1, score: 10, maxScore: 10, isCorrect: true },
  2: { questionId: 2, score: 15, maxScore: 20, isCorrect: false }, // Thiếu 1 đáp án đúng
  3: {
    questionId: 3,
    score: 16,
    maxScore: 20,
    teacherComment: `Bài làm của em đã nêu được giá trị nhân đạo trong "Truyện Kiều" một cách cơ bản, điều này cho thấy em đã nắm được nội dung chính của tác phẩm. Tuy nhiên, để đạt điểm cao hơn, em cần phân tích sâu hơn về các khía cạnh cụ thể của giá trị nhân đạo. 

Em nên làm rõ các biểu hiện của giá trị nhân đạo như: sự đồng cảm với số phận người phụ nữ, lòng thương xót trước những đau khổ của con người, sự phê phán xã hội phong kiến bất công. Ngoài ra, em cần đưa ra các ví dụ minh họa cụ thể từ tác phẩm để làm rõ luận điểm của mình, chẳng hạn như các câu thơ thể hiện tình cảm của Nguyễn Du đối với nhân vật Thúy Kiều.

Cuối cùng, em nên liên hệ với bối cảnh xã hội phong kiến đương thời để làm nổi bật giá trị nhân đạo của tác phẩm. Hãy cố gắng phát triển thêm ý tưởng và phân tích sâu hơn trong các bài viết tiếp theo.`,
  },
  4: {
    questionId: 4,
    score: 12,
    maxScore: 15,
    teacherComment: `Em đã hiểu được khái niệm "Việt hóa" và nêu được một số điểm cơ bản như sử dụng ngôn ngữ dân tộc và thể thơ lục bát. Tuy nhiên, phần giải thích của em còn khá sơ sài và chưa đầy đủ.

Để làm rõ hơn về quá trình Việt hóa, em cần giải thích cụ thể hơn về cách Nguyễn Du đã biến đổi tác phẩm từ bản gốc Trung Quốc. Em nên so sánh giữa "Kim Vân Kiều truyện" (bản gốc) và "Truyện Kiều" (bản Việt hóa) để làm nổi bật những điểm khác biệt, chẳng hạn như cách xử lý nhân vật, cách thể hiện tư tưởng, và cách sử dụng ngôn ngữ.

Ngoài ra, em cần làm rõ ý nghĩa của việc Việt hóa: không chỉ là dịch thuật mà còn là sáng tạo lại, đưa vào những giá trị văn hóa, tư tưởng của dân tộc Việt Nam, biến một tác phẩm ngoại lai thành một kiệt tác văn học dân tộc. Hãy cố gắng phân tích sâu hơn và đưa ra nhiều ví dụ cụ thể hơn.`,
  },
  5: {
    questionId: 5,
    score: 20,
    maxScore: 25,
    teacherComment: `Bài viết của em có suy nghĩ sâu sắc và phân tích tốt về nhân vật Thúy Kiều. Em đã nêu được số phận bi kịch của nhân vật và liên hệ với số phận của người phụ nữ trong xã hội phong kiến một cách rõ ràng. Phần phân tích về sự hy sinh của Kiều và giá trị nhân đạo của tác phẩm cũng được thể hiện tốt.

Tuy nhiên, để đạt điểm tối đa, em có thể mở rộng thêm về ý nghĩa nhân đạo của tác phẩm. Em nên phân tích sâu hơn về cách Nguyễn Du thể hiện sự đồng cảm với nhân vật, không chỉ qua việc miêu tả số phận bi kịch mà còn qua cách ca ngợi phẩm chất cao đẹp của Kiều. Ngoài ra, em có thể liên hệ với các nhân vật khác trong tác phẩm để làm nổi bật thêm giá trị nhân đạo.

Nhìn chung, đây là một bài viết tốt với tư duy phân tích rõ ràng. Em hãy tiếp tục phát triển kỹ năng viết và phân tích văn học.`,
  },
  6: {
    questionId: 6,
    score: 22,
    maxScore: 30,
    teacherComment: `Bài nghị luận của em có cấu trúc tốt với các luận điểm rõ ràng. Em đã phân tích được các khía cạnh về ảnh hưởng của văn hóa Trung Hoa và bản sắc dân tộc trong văn học trung đại Việt Nam một cách có hệ thống. Phần phân tích về hình thức, đề tài và tư tưởng cũng được trình bày logic.

Tuy nhiên, để đạt điểm cao hơn, em cần thêm nhiều dẫn chứng cụ thể từ các tác phẩm văn học trung đại. Thay vì chỉ nêu tên tác phẩm, em nên trích dẫn các đoạn thơ, đoạn văn cụ thể để minh chứng cho luận điểm của mình. Ví dụ, khi nói về "Truyện Kiều", em có thể trích dẫn một số câu thơ tiêu biểu thể hiện sự Việt hóa.

Ngoài ra, phần kết luận của em cần mạnh mẽ và ấn tượng hơn. Em nên tổng hợp lại các luận điểm chính và đưa ra nhận định tổng quát về giá trị của văn học trung đại Việt Nam trong việc tiếp thu và sáng tạo. Hãy cố gắng viết phần kết luận sao cho để lại ấn tượng sâu sắc với người đọc.`,
  },
};

type ExamType = {
  id: number;
  name: string;
  description: string;
  totalPoints: number;
  durationMinutes: number;
  assessmentType: string;
  assessmentTypeLabel: string;
  submittedAt: string;
  gradedAt: string | null;
  isScoreHidden?: boolean;
};

export const MyClassroom: React.FC = () => {
  const navigate = useNavigate();
  const [selectedClassroom, setSelectedClassroom] = useState<typeof HARDCODED_CLASSROOMS[0] | null>(null);
  const [selectedExam, setSelectedExam] = useState<ExamType | null>(null);

  // Tính điểm cho exam được chọn
  const totalScore = selectedExam ? Object.values(HARDCODED_GRADING_RESULTS).reduce((sum, result) => sum + result.score, 0) : 0;
  const maxScore = selectedExam ? selectedExam.totalPoints : 0;
  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  // Calculate scores by question type
  const multipleChoiceScore = HARDCODED_QUESTIONS
    .filter(q => q.questionType === 'SINGLE_CHOICE' || q.questionType === 'MULTIPLE_CHOICE')
    .reduce((sum, q) => sum + (HARDCODED_GRADING_RESULTS[q.id]?.score || 0), 0);
  
  const essayScore = HARDCODED_QUESTIONS
    .filter(q => q.questionType === 'ESSAY')
    .reduce((sum, q) => sum + (HARDCODED_GRADING_RESULTS[q.id]?.score || 0), 0);

  // Hiển thị chi tiết bài kiểm tra
  if (selectedExam) {
    const isGraded = selectedExam.gradedAt !== null;
    const isScoreHidden = selectedExam.isScoreHidden === true;
    const showScore = isGraded && !isScoreHidden;

    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={() => setSelectedExam(null)}
              className="mb-4 flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại danh sách bài kiểm tra
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedExam.name}</h1>
            <p className="text-gray-600">{selectedExam.description}</p>
          </div>

          {/* Score Summary */}
          {showScore ? (
            <Card className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Tổng điểm</h2>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-primary-600">{totalScore}</span>
                    <span className="text-xl text-gray-500">/ {maxScore}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600 mb-1">Tỷ lệ đạt</div>
                  <div className="text-3xl font-bold text-gray-900">{percentage}%</div>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      percentage >= 50 ? 'bg-green-500' : percentage >= 30 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Trắc nghiệm</p>
                  <p className="text-xl font-bold text-gray-900">{multipleChoiceScore} điểm</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Tự luận</p>
                  <p className="text-xl font-bold text-gray-900">{essayScore} điểm</p>
                </div>
              </div>
            </Card>
          ) : isScoreHidden ? (
            <Card className="mb-6">
              <div className="flex items-center justify-center gap-3 py-6">
                <EyeOff className="h-6 w-6 text-gray-400" />
                <div className="text-center">
                  <p className="text-lg font-semibold text-gray-700 mb-1">Điểm đã bị giáo viên ẩn</p>
                  <p className="text-sm text-gray-500">Bạn có thể xem lại câu trả lời và nhận xét của giáo viên bên dưới</p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="mb-6">
              <div className="flex items-center justify-center gap-3 py-6">
                <Clock className="h-6 w-6 text-yellow-500" />
                <div className="text-center">
                  <p className="text-lg font-semibold text-gray-700 mb-1">Bài làm đang chờ giáo viên chấm</p>
                  <p className="text-sm text-gray-500">Bạn có thể xem lại câu trả lời của mình bên dưới</p>
                </div>
              </div>
            </Card>
          )}

          {/* Questions Review */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Chi tiết câu trả lời</h2>
            {HARDCODED_QUESTIONS.map((question, index) => {
              const questionNumber = index + 1;
              const studentAnswer = HARDCODED_STUDENT_ANSWERS[question.id];
              const gradingResult = HARDCODED_GRADING_RESULTS[question.id];
              const isCorrect = gradingResult?.isCorrect;

              return (
                <Card key={question.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-gray-900">Câu {questionNumber}</span>
                        <span className="text-sm text-gray-500">({question.points} điểm)</span>
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                          {question.skill.displayName}
                        </span>
                      </div>
                      <p className="text-gray-900 mb-4">{question.questionText}</p>
                    </div>
                    {isCorrect !== undefined && (
                      <div className="ml-4">
                        {isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Student Answer */}
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Câu trả lời của bạn:</p>
                    {question.questionType === 'ESSAY' ? (
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 max-h-96 overflow-y-auto">
                        <div className="prose prose-sm max-w-none text-gray-900 whitespace-pre-wrap leading-relaxed">
                          {typeof studentAnswer === 'string' ? studentAnswer : ''}
                        </div>
                      </div>
                    ) : question.questionType === 'MULTIPLE_CHOICE' ? (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <ul className="list-disc list-inside text-gray-900">
                          {Array.isArray(studentAnswer) ? (
                            studentAnswer.map((opt, i) => {
                              const optionLabel = question.options?.find(o => o.value === opt)?.label || opt;
                              return <li key={i}>{optionLabel}</li>;
                            })
                          ) : (
                            <li>{question.options?.find(o => o.value === studentAnswer)?.label || studentAnswer}</li>
                          )}
                        </ul>
                      </div>
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-gray-900">
                          {question.options?.find(o => o.value === studentAnswer)?.label || studentAnswer}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Correct Answer (for multiple choice) */}
                  {question.questionType !== 'ESSAY' && question.options && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Đáp án đúng:</p>
                      <div className="space-y-2">
                        {question.options.map((option) => {
                          const isCorrectAnswer = option.isCorrect;
                          const isStudentAnswer = question.questionType === 'MULTIPLE_CHOICE'
                            ? Array.isArray(studentAnswer) && studentAnswer.includes(option.value)
                            : studentAnswer === option.value;

                          return (
                            <div
                              key={option.value}
                              className={`p-3 rounded-lg border-2 ${
                                isCorrectAnswer
                                  ? 'bg-green-50 border-green-500'
                                  : isStudentAnswer && !isCorrectAnswer
                                  ? 'bg-red-50 border-red-500'
                                  : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{option.value}.</span>
                                <span>{option.label}</span>
                                {isCorrectAnswer && (
                                  <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
                                )}
                                {isStudentAnswer && !isCorrectAnswer && (
                                  <XCircle className="w-4 h-4 text-red-500 ml-auto" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Grading Result */}
                  {isGraded && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      {showScore ? (
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">Điểm đạt được:</span>
                          <span className={`text-xl font-bold ${
                            gradingResult?.score === gradingResult?.maxScore
                              ? 'text-green-600'
                              : gradingResult?.score && gradingResult.score > 0
                              ? 'text-yellow-600'
                              : 'text-red-600'
                          }`}>
                            {gradingResult?.score || 0} / {gradingResult?.maxScore || question.points}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">Điểm tối đa:</span>
                          <span className="text-xl font-bold text-gray-500">
                            {gradingResult?.maxScore || question.points} điểm
                          </span>
                        </div>
                      )}

                      {/* Teacher Comment (for essay) */}
                      {question.questionType === 'ESSAY' && gradingResult?.teacherComment && (
                        <div className="mt-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-sm font-medium text-blue-900 mb-2">Nhận xét của giáo viên:</p>
                          <div className="text-blue-800 text-sm whitespace-pre-wrap leading-relaxed">
                            {gradingResult.teacherComment}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Chưa chấm */}
                  {!isGraded && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-700">Điểm tối đa:</span>
                        <span className="text-xl font-bold text-gray-500">
                          {question.points} điểm
                        </span>
                      </div>
                      <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-800">
                          Bài làm của bạn đang chờ giáo viên chấm. Bạn có thể xem lại câu trả lời của mình ở trên.
                        </p>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-6">
            <Button variant="outline" onClick={() => setSelectedExam(null)}>
              Quay lại danh sách bài kiểm tra
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Hiển thị danh sách bài kiểm tra của lớp được chọn
  if (selectedClassroom) {
    const exams = HARDCODED_EXAMS[selectedClassroom.id] || [];
    
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={() => setSelectedClassroom(null)}
              className="mb-4 flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại danh sách lớp học
            </Button>
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-3 bg-primary-100 rounded-lg">
                      <BookOpen className="h-6 w-6 text-primary-600" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">{selectedClassroom.name}</h1>
                      <p className="text-gray-600">{selectedClassroom.description}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{selectedClassroom.studentsCount} học sinh</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      <span>{selectedClassroom.gradeName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>Giáo viên: {selectedClassroom.teacherName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Exams List */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Bài kiểm tra đã làm</h2>
            {exams.length === 0 ? (
              <Card>
                <div className="text-center py-8 text-gray-500">
                  Chưa có bài kiểm tra nào đã nộp
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {exams.map((exam) => {
                  const isGraded = exam.gradedAt !== null;
                  const isScoreHidden = exam.isScoreHidden === true;
                  const showScore = isGraded && !isScoreHidden;
                  
                  // Tính điểm cho từng exam (tạm thời dùng chung grading results)
                  const examTotalScore = showScore 
                    ? Object.values(HARDCODED_GRADING_RESULTS).reduce((sum, result) => sum + result.score, 0)
                    : 0;
                  const examPercentage = showScore ? Math.round((examTotalScore / exam.totalPoints) * 100) : 0;

                  return (
                    <Card key={exam.id}>
                      <div
                        onClick={() => setSelectedExam(exam)}
                        className="p-4 hover:bg-gray-50 cursor-pointer transition-colors rounded-lg border border-transparent hover:border-primary-200"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <FileText className="h-5 w-5 text-primary-600" />
                              <h3 className="text-lg font-semibold text-gray-900">{exam.name}</h3>
                              <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded">
                                {exam.assessmentTypeLabel}
                              </span>
                            </div>
                            <p className="text-gray-600 text-sm mb-2">{exam.description}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>Nộp: {new Date(exam.submittedAt).toLocaleString('vi-VN')}</span>
                              </div>
                              {isGraded ? (
                                <div className="flex items-center gap-1">
                                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                                  <span>Đã chấm: {new Date(exam.gradedAt!).toLocaleString('vi-VN')}</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4 text-yellow-500" />
                                  <span className="text-yellow-600 font-medium">Chờ chấm</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="ml-4 text-right">
                            {showScore ? (
                              <>
                                <div className="text-2xl font-bold text-primary-600 mb-1">
                                  {examTotalScore} / {exam.totalPoints}
                                </div>
                                <div className="text-sm text-gray-600">{examPercentage}%</div>
                              </>
                            ) : isScoreHidden ? (
                              <div className="text-sm text-gray-500 italic">
                                Điểm đã bị ẩn
                              </div>
                            ) : (
                              <div className="text-sm text-gray-500">
                                Chưa có điểm
                              </div>
                            )}
                            <ChevronRight className="h-5 w-5 text-gray-400 mt-2" />
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Hiển thị danh sách lớp học
  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Lớp học của tôi</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HARDCODED_CLASSROOMS.map((classroom) => {
            const exams = HARDCODED_EXAMS[classroom.id] || [];
            
            return (
              <Card
                key={classroom.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setSelectedClassroom(classroom)}
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary-100 rounded-lg">
                    <BookOpen className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900 mb-1">{classroom.name}</h2>
                    <p className="text-gray-600 text-sm mb-3">{classroom.description}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{classroom.studentsCount} học sinh</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        <span>{classroom.gradeName}</span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mb-2">
                      Giáo viên: {classroom.teacherName}
                    </div>
                    <div className="text-sm text-primary-600 font-medium">
                      {exams.length} bài kiểm tra đã nộp
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

