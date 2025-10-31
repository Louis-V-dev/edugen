import React from 'react';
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

export const HomePage: React.FC = () => {
  const features = [
    {
      icon: <FileText className="h-8 w-8 text-primary-600" />,
      title: "Tạo giáo án thông minh",
      description: "Hỗ trợ tạo giáo án chi tiết với các bước giảng dạy rõ ràng, phù hợp với chương trình học."
    },
    {
      icon: <HelpCircle className="h-8 w-8 text-primary-600" />,
      title: "Ngân hàng câu hỏi",
      description: "Kho câu hỏi phong phú với nhiều dạng bài tập từ cơ bản đến nâng cao cho học sinh luyện tập."
    },
    {
      icon: <Users className="h-8 w-8 text-primary-600" />,
      title: "Quản lý lớp học",
      description: "Theo dõi tiến độ học tập của học sinh và quản lý thông tin lớp học một cách hiệu quả."
    },
    {
      icon: <Clock className="h-8 w-8 text-primary-600" />,
      title: "Tiết kiệm thời gian",
      description: "Tự động hóa các công việc lặp đi lặp lại, giúp giáo viên tập trung vào giảng dạy."
    }
  ];

  const stats = [
    { number: "500+", label: "Giáo viên sử dụng" },
    { number: "10,000+", label: "Giáo án được tạo" },
    { number: "50,000+", label: "Câu hỏi trong ngân hàng" },
    { number: "95%", label: "Độ hài lòng" }
  ];

  const testimonials = [
    {
      name: "Cô Nguyễn Thị Lan",
      role: "Giáo viên Văn - THPT Lê Quý Đôn",
      content: "EduGen giúp tôi tiết kiệm rất nhiều thời gian trong việc soạn giáo án. Giao diện thân thiện và dễ sử dụng.",
      rating: 5
    },
    {
      name: "Thầy Trần Văn Minh",
      role: "Giáo viên Văn - THCS Nguyễn Du",
      content: "Ngân hàng câu hỏi rất phong phú, giúp tôi có nhiều lựa chọn để tạo bài kiểm tra cho học sinh.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-primary-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Nền tảng hỗ trợ
              <span className="text-primary-600 block">giáo viên Văn học</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Tạo giáo án thông minh, quản lý câu hỏi luyện tập và nâng cao chất lượng giảng dạy 
              với công nghệ AI tiên tiến.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8 py-4">
                Bắt đầu miễn phí
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                Xem demo
              </Button>
            </div>
          </div>
        </div>
      </section>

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
              Tính năng nổi bật
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Các công cụ mạnh mẽ giúp giáo viên tạo giáo án và quản lý lớp học hiệu quả
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} hover className="text-center">
                <div className="flex justify-center mb-4">
                  {feature.icon}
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
            Sẵn sàng bắt đầu?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Tham gia cùng hàng trăm giáo viên đang sử dụng EduGen để nâng cao chất lượng giảng dạy
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-4">
              Đăng ký ngay
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-primary-600">
              Liên hệ tư vấn
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};