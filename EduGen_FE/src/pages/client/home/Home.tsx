import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { 
  FileText, 
  HelpCircle, 
  Users, 
  Clock, 
  ArrowRight,
  Star
} from 'lucide-react';
import { settingsService } from '../../../services/settingsService';
import type {
  HeroContent,
  FeatureContent,
  StatContent,
  TestimonialContent,
  FeaturesSection,
  ClassroomResponse,
  ClassroomSummaryResponse,
} from '../../../types';
import { useStudentClassrooms } from '../../../hooks/useClassrooms';
import { useAuthStore } from '../../../store/useAuthStore';
import { notify } from '../../../components/common/Toast';

const iconMap: Record<string, React.ReactElement> = {
  'FileText': <FileText className="h-8 w-8 text-primary-600" />,
  'HelpCircle': <HelpCircle className="h-8 w-8 text-primary-600" />,
  'Users': <Users className="h-8 w-8 text-primary-600" />,
  'Clock': <Clock className="h-8 w-8 text-primary-600" />,
};

const DEFAULT_HERO: HeroContent = {
  title: 'Nền tảng hỗ trợ',
  subtitle: 'giáo viên Văn học',
  description: 'Tạo giáo án thông minh, quản lý câu hỏi luyện tập và nâng cao chất lượng giảng dạy với công nghệ AI tiên tiến.',
  primaryButtonText: 'Bắt đầu miễn phí',
  primaryButtonUrl: '/register',
  secondaryButtonText: 'Xem demo',
  secondaryButtonUrl: '/demo',
};

const DEFAULT_FEATURES: FeatureContent[] = [
  {
    icon: 'FileText',
    title: 'Tạo giáo án thông minh',
    description: 'Hỗ trợ tạo giáo án chi tiết với các bước giảng dạy rõ ràng, phù hợp với chương trình học.',
  },
  {
    icon: 'HelpCircle',
    title: 'Ngân hàng câu hỏi',
    description: 'Kho câu hỏi phong phú với nhiều dạng bài tập từ cơ bản đến nâng cao cho học sinh luyện tập.',
  },
  {
    icon: 'Users',
    title: 'Quản lý lớp học',
    description: 'Theo dõi tiến độ học tập của học sinh và quản lý thông tin lớp học một cách hiệu quả.',
  },
  {
    icon: 'Clock',
    title: 'Tiết kiệm thời gian',
    description: 'Tự động hóa các công việc lặp đi lặp lại, giúp giáo viên tập trung vào giảng dạy.',
  },
];

const DEFAULT_STATS: StatContent[] = [
  { number: '500+', label: 'Giáo viên sử dụng' },
  { number: '10,000+', label: 'Giáo án được tạo' },
  { number: '50,000+', label: 'Câu hỏi trong ngân hàng' },
  { number: '95%', label: 'Độ hài lòng' },
];

const DEFAULT_TESTIMONIALS: TestimonialContent[] = [
  {
    name: 'Cô Nguyễn Thị Lan',
    role: 'Giáo viên Văn - THPT Lê Quý Đôn',
    content: 'EduGen giúp tôi tiết kiệm rất nhiều thời gian trong việc soạn giáo án. Giao diện thân thiện và dễ sử dụng.',
    rating: 5,
  },
  {
    name: 'Thầy Trần Văn Minh',
    role: 'Giáo viên Văn - THCS Nguyễn Du',
    content: 'Ngân hàng câu hỏi rất phong phú, giúp tôi có nhiều lựa chọn để tạo bài kiểm tra cho học sinh.',
    rating: 5,
  },
];

export const HomePage: React.FC = () => {
  const [hero, setHero] = useState<HeroContent | null>(null);
  const [featuresSection, setFeaturesSection] = useState<FeaturesSection | null>(null);
  const [stats, setStats] = useState<StatContent[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialContent[]>([]);
  const [cta, setCta] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [selectedClass, setSelectedClass] = useState<ClassroomSummaryResponse | null>(null);
  const [showJoinModal, setShowJoinModal] = useState(false);

  const {
    joinedClassrooms,
    searchResults,
    loading,
    error,
    fetchJoined,
    search,
    join,
    clearError,
  } = useStudentClassrooms();

  const { user, isAuthenticated } = useAuthStore();
  const isStudent = useMemo(() => isAuthenticated && user?.role === 'STUDENT', [isAuthenticated, user]);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (isStudent) {
      fetchJoined().catch((err) => console.error('Failed to load joined classrooms', err));
    }
  }, [fetchJoined, isStudent]);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const [heroData, featuresData, statsData, testimonialsData, ctaData] = await Promise.all([
        settingsService.getBySectionKey('hero'),
        settingsService.getBySectionKey('features'),
        settingsService.getBySectionKey('stats'),
        settingsService.getBySectionKey('testimonials'),
        settingsService.getBySectionKey('cta'),
      ]);

      if (heroData?.contentJson) {
        setHero(JSON.parse(heroData.contentJson));
      } else {
        setHero(DEFAULT_HERO);
      }
      if (featuresData?.contentJson) {
        const parsed = JSON.parse(featuresData.contentJson);
        // Check if it's old format (array) or new format (object with sectionTitle, sectionDescription, features)
        if (Array.isArray(parsed)) {
          setFeaturesSection({
            sectionTitle: 'Tính năng nổi bật',
            sectionDescription: 'Các công cụ mạnh mẽ giúp giáo viên tạo giáo án và quản lý lớp học hiệu quả',
            features: parsed,
          });
        } else {
          setFeaturesSection(parsed);
        }
      } else {
        setFeaturesSection({
          sectionTitle: 'Tính năng nổi bật',
          sectionDescription: 'Các công cụ mạnh mẽ giúp giáo viên tạo giáo án và quản lý lớp học hiệu quả',
          features: DEFAULT_FEATURES,
        });
      }
      if (statsData?.contentJson) {
        setStats(JSON.parse(statsData.contentJson));
      } else {
        setStats(DEFAULT_STATS);
      }
      if (testimonialsData?.contentJson) {
        setTestimonials(JSON.parse(testimonialsData.contentJson));
      } else {
        setTestimonials(DEFAULT_TESTIMONIALS);
      }
      if (ctaData?.contentJson) {
        setCta(JSON.parse(ctaData.contentJson));
      } else {
        setCta({
          title: 'Sẵn sàng bắt đầu?',
          description: 'Tham gia cùng hàng trăm giáo viên đang sử dụng EduGen để nâng cao chất lượng giảng dạy',
          primaryButtonText: 'Đăng ký ngay',
          primaryButtonUrl: '/register',
          secondaryButtonText: 'Liên hệ tư vấn',
          secondaryButtonUrl: '/contact',
        });
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    await search(searchTerm);
  };

  const handleOpenJoin = (classroom: ClassroomSummaryResponse) => {
    setSelectedClass(classroom);
    setJoinPassword('');
    setShowJoinModal(true);
  };

  const handleJoin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedClass) return;
    if (!joinPassword.trim()) {
      notify.error('Vui lòng nhập mật khẩu lớp học');
      return;
    }
    try {
      await join(selectedClass.id, { password: joinPassword.trim() });
      notify.success(`Đã tham gia lớp ${selectedClass.name}`);
      setShowJoinModal(false);
      setSelectedClass(null);
      setJoinPassword('');
    } catch (err) {
      console.error('Join classroom failed', err);
    }
  };

  const renderJoinedClasses = (classes: ClassroomResponse[]) => {
    if (classes.length === 0) {
      return (
        <Card className="p-6">
          <p className="text-gray-600 text-sm">
            Bạn chưa tham gia lớp học nào. Tìm kiếm lớp bằng tên và nhập mật khẩu do giáo viên cung cấp.
          </p>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((classroom) => (
          <Card key={classroom.id} className="p-5 space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">{classroom.name}</h3>
            <p className="text-sm text-gray-600">
              Khối lớp: {classroom.gradeName ?? 'Chưa phân loại'}
            </p>
            <p className="text-sm text-gray-600">
              Sĩ số: {classroom.studentsCount ?? 0}
              {classroom.maxStudents ? ` / ${classroom.maxStudents}` : ''}
            </p>
            <p className="text-xs text-gray-500">
              Bạn đã tham gia lớp học này.
            </p>
          </Card>
        ))}
      </div>
    );
  };

  const renderSearchResults = (classes: ClassroomSummaryResponse[]) => {
    if (classes.length === 0) {
      return (
        <div className="text-sm text-gray-500">
          Không tìm thấy lớp phù hợp. Hãy thử từ khóa khác.
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {classes.map((classroom) => {
          const hasJoined = joinedClassrooms.some((joined) => joined.id === classroom.id);
          return (
            <Card key={classroom.id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{classroom.name}</h3>
                <p className="text-sm text-gray-600">
                  Giáo viên: {classroom.teacherName ?? 'Đang cập nhật'}
                </p>
                <p className="text-sm text-gray-600">
                  Khối lớp: {classroom.gradeName ?? 'Chưa phân loại'}
                </p>
                <p className="text-sm text-gray-600">
                  Sĩ số: {classroom.studentsCount ?? 0}
                  {classroom.maxStudents ? ` / ${classroom.maxStudents}` : ''}
                </p>
              </div>
              <div>
                <Button
                  onClick={() => handleOpenJoin(classroom)}
                  disabled={hasJoined}
                  className="w-full md:w-auto"
                >
                  {hasJoined ? 'Đã tham gia' : 'Tham gia lớp'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-primary-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              {hero?.title || 'Nền tảng hỗ trợ'}
              <span className="text-primary-600 block">{hero?.subtitle || 'giáo viên Văn học'}</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {hero?.description || 'Tạo giáo án thông minh, quản lý câu hỏi luyện tập và nâng cao chất lượng giảng dạy với công nghệ AI tiên tiến.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={hero?.primaryButtonUrl ?? '/register'}>
                <Button size="lg" className="text-lg px-8 py-4">
                  {hero?.primaryButtonText || 'Bắt đầu miễn phí'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to={hero?.secondaryButtonUrl ?? '/demo'}>
                <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                  {hero?.secondaryButtonText || 'Xem demo'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Student Classroom Section */}
      {isStudent && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Tìm kiếm lớp học</h2>
                  <p className="text-sm text-gray-600 mt-2">
                    Nhập tên lớp do giáo viên cung cấp, sau đó nhập mật khẩu để tham gia.
                  </p>
                </div>
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Nhập tên lớp học..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Đang tìm...' : 'Tìm kiếm'}
                  </Button>
                </form>
              </div>
              {error && (
                <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between">
                  <span>{error}</span>
                  <Button variant="ghost" onClick={clearError} className="text-sm">
                    Đóng
                  </Button>
                </div>
              )}
              {searchTerm && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Kết quả tìm kiếm</h3>
                  {loading ? (
                    <div className="text-gray-500 text-sm">Đang tải kết quả...</div>
                  ) : (
                    renderSearchResults(searchResults)
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Lớp học của bạn</h2>
                <Button variant="outline" onClick={() => fetchJoined()}>
                  Làm mới
                </Button>
              </div>
              {loading && joinedClassrooms.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-gray-500">
                  Đang tải lớp học đã tham gia...
                </div>
              ) : (
                renderJoinedClasses(joinedClassrooms)
              )}
            </div>
          </div>
        </section>
      )}

      {/* Join Modal */}
      {showJoinModal && selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <form onSubmit={handleJoin}>
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Tham gia lớp {selectedClass.name}
                </h2>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mật khẩu lớp học
                  </label>
                  <input
                    type="password"
                    value={joinPassword}
                    onChange={(event) => setJoinPassword(event.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    required
                    minLength={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Vui lòng nhập mật khẩu do giáo viên cung cấp để tham gia lớp.
                  </p>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowJoinModal(false);
                    setSelectedClass(null);
                    setJoinPassword('');
                  }}
                >
                  Hủy
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Đang xử lý...' : 'Tham gia lớp'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {featuresSection?.sectionTitle || 'Tính năng nổi bật'}
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {featuresSection?.sectionDescription || 'Các công cụ mạnh mẽ giúp giáo viên tạo giáo án và quản lý lớp học hiệu quả'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {(featuresSection?.features || []).map((feature, index) => (
              <Card key={index} hover className="text-center">
                <div className="flex justify-center mb-4">
                  {iconMap[feature.icon] || iconMap['FileText']}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Cách thức hoạt động
            </h2>
            <p className="text-xl text-gray-600">
              Chỉ với 3 bước đơn giản để bắt đầu
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Đăng ký tài khoản</h3>
              <p className="text-gray-600">
                Tạo tài khoản miễn phí và cung cấp thông tin cơ bản về bản thân
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Tạo nội dung</h3>
              <p className="text-gray-600">
                Sử dụng các công cụ AI để tạo giáo án và câu hỏi phù hợp với chương trình học
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Áp dụng giảng dạy</h3>
              <p className="text-gray-600">
                Sử dụng các tài liệu đã tạo để giảng dạy và đánh giá hiệu quả
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Phản hồi từ giáo viên
            </h2>
            <p className="text-xl text-gray-600">
              Những chia sẻ chân thực từ cộng đồng giáo viên
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index}>
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic">
                  "{testimonial.content}"
                </p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-gray-600 text-sm">{testimonial.role}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {cta?.title || 'Sẵn sàng bắt đầu?'}
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            {cta?.description || 'Tham gia cùng hàng trăm giáo viên đang sử dụng EduGen để nâng cao chất lượng giảng dạy'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={cta?.primaryButtonUrl ?? '/register'}>
              <Button size="lg" variant="secondary" className="text-lg px-8 py-4">
                {cta?.primaryButtonText || 'Đăng ký ngay'}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to={cta?.secondaryButtonUrl ?? '/contact'}>
              <Button size="lg" variant="outline" className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-primary-600">
                {cta?.secondaryButtonText || 'Liên hệ tư vấn'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};