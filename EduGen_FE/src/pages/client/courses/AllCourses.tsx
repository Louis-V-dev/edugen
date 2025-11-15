import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Lock, Users, GraduationCap, ArrowRight } from 'lucide-react';
import { Input } from '../../../components/common/Input';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { classroomService } from '../../../services/classroomService';
import { notify } from '../../../components/common/Toast';
import type { ClassroomSummaryResponse } from '../../../types';

export const AllCourses: React.FC = () => {
  const navigate = useNavigate();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<ClassroomSummaryResponse[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState<ClassroomSummaryResponse | null>(null);
  const [password, setPassword] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleSearch = async () => {
    const trimmedKeyword = searchKeyword.trim();
    
    if (!trimmedKeyword) {
      notify.warn('Vui lòng nhập tên lớp học để tìm kiếm');
      return;
    }

    if (trimmedKeyword.length < 2) {
      notify.warn('Tên lớp học phải có ít nhất 2 ký tự');
      return;
    }

    setIsSearching(true);
    try {
      const results = await classroomService.search(trimmedKeyword);
      setSearchResults(results);
      if (results.length === 0) {
        notify.info(`Không tìm thấy lớp học nào với tên "${trimmedKeyword}"`);
      }
    } catch (error: any) {
      notify.error(error.message || 'Có lỗi xảy ra khi tìm kiếm lớp học');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleJoin = async () => {
    if (!selectedClassroom) return;
    
    if (!password.trim()) {
      notify.warn('Vui lòng nhập mật khẩu lớp học');
      return;
    }

    setIsJoining(true);
    try {
      await classroomService.join(selectedClassroom.id, { password: password.trim() });
      notify.success('Tham gia lớp học thành công!');
      // Redirect to my courses or refresh
      navigate('/my-courses');
    } catch (error: any) {
      notify.error(error.message || 'Có lỗi xảy ra khi tham gia lớp học');
    } finally {
      setIsJoining(false);
    }
  };

  const handleSelectClassroom = (classroom: ClassroomSummaryResponse) => {
    setSelectedClassroom(classroom);
    setPassword('');
  };

  const handleBackToSearch = () => {
    setSelectedClassroom(null);
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tất cả lớp học</h1>
          <p className="text-gray-600">Tìm kiếm và tham gia lớp học</p>
        </div>

        {!selectedClassroom ? (
          /* Search Form */
          <Card className="p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Tìm kiếm lớp học</h2>
              <p className="text-sm text-gray-600">
                Nhập tên lớp do giáo viên cung cấp, sau đó nhập mật khẩu để tham gia.
              </p>
            </div>

            <div className="flex gap-3 mb-6">
              <div className="flex-1">
                <Input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  placeholder="Nhập tên lớp học..."
                  leftIcon={<Search className="h-5 w-5 text-gray-400" />}
                />
              </div>
              <Button
                onClick={handleSearch}
                disabled={isSearching || !searchKeyword.trim()}
                loading={isSearching}
              >
                <Search className="h-5 w-5 mr-2" />
                Tìm kiếm
              </Button>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  Kết quả tìm kiếm ({searchResults.length})
                </h3>
                {searchResults.map((classroom) => (
                  <div
                    key={classroom.id}
                    onClick={() => handleSelectClassroom(classroom)}
                    className="cursor-pointer"
                  >
                    <Card hover className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <GraduationCap className="h-5 w-5 text-primary-600" />
                            <h4 className="text-lg font-semibold text-gray-900">{classroom.name}</h4>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>
                                {classroom.studentsCount || 0}
                                {classroom.maxStudents ? ` / ${classroom.maxStudents}` : ''} học sinh
                              </span>
                            </div>
                            {classroom.gradeName && (
                              <div className="flex items-center gap-1">
                                <span>Khối: {classroom.gradeName}</span>
                              </div>
                            )}
                            {classroom.teacherName && (
                              <div>
                                <span>Giáo viên: {classroom.teacherName}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            )}

            {searchResults.length === 0 && searchKeyword && !isSearching && (
              <div className="text-center py-8 text-gray-500">
                <p>Không tìm thấy lớp học nào với tên "{searchKeyword}"</p>
              </div>
            )}
          </Card>
        ) : (
          /* Join Form */
          <Card className="p-6">
            <button
              onClick={handleBackToSearch}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
            >
              <ArrowRight className="h-5 w-5 mr-2 rotate-180" />
              <span>Quay lại tìm kiếm</span>
            </button>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Tham gia lớp học</h2>
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-3 mb-2">
                  <GraduationCap className="h-6 w-6 text-primary-600" />
                  <h3 className="text-lg font-semibold text-gray-900">{selectedClassroom.name}</h3>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  {selectedClassroom.gradeName && (
                    <span>Khối: {selectedClassroom.gradeName}</span>
                  )}
                  {selectedClassroom.teacherName && (
                    <span>Giáo viên: {selectedClassroom.teacherName}</span>
                  )}
                  <span>
                    {selectedClassroom.studentsCount || 0}
                    {selectedClassroom.maxStudents ? ` / ${selectedClassroom.maxStudents}` : ''} học sinh
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                type="password"
                label="Mật khẩu lớp học"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleJoin();
                  }
                }}
                placeholder="Nhập mật khẩu do giáo viên cung cấp"
                leftIcon={<Lock className="h-5 w-5 text-gray-400" />}
                helperText="Nhập mật khẩu lớp học để tham gia"
              />

              <div className="flex gap-3">
                <Button
                  onClick={handleJoin}
                  disabled={isJoining || !password.trim()}
                  loading={isJoining}
                  className="flex-1"
                >
                  Tham gia lớp học
                </Button>
                <Button
                  variant="outline"
                  onClick={handleBackToSearch}
                  disabled={isJoining}
                >
                  Hủy
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

