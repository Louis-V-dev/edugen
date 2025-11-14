import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import {
  Calendar,
  Clock,
  FileText,
  CheckCircle,
  AlertCircle,
  BookOpen,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type TimelineFilter = 'today' | 'week' | 'month' | 'all';

interface Submission {
  id: string;
  title: string;
  type: 'assignment' | 'quiz' | 'exam';
  classroom: string;
  deadline: string;
  status: 'pending' | 'submitted' | 'overdue';
  submittedAt?: string;
}

interface CalendarEvent {
  date: string; // YYYY-MM-DD
  type: 'deadline' | 'submission' | 'quiz';
  title: string;
  classroom: string;
  time?: string;
}

export const ClientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('week');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Hardcoded data
  const submissions: Submission[] = [
    {
      id: '1',
      title: 'Bài tập về nhà: Phân tích tác phẩm "Truyện Kiều"',
      type: 'assignment',
      classroom: 'Văn 12A1',
      deadline: '2024-12-20T23:59:59',
      status: 'pending',
    },
    {
      id: '2',
      title: 'Quiz: Kiểm tra từ vựng tuần 15',
      type: 'quiz',
      classroom: 'Văn 12A1',
      deadline: '2024-12-18T10:00:00',
      status: 'submitted',
      submittedAt: '2024-12-17T14:30:00',
    },
    {
      id: '3',
      title: 'Bài tập: Viết đoạn văn nghị luận',
      type: 'assignment',
      classroom: 'Văn 12A2',
      deadline: '2024-12-15T23:59:59',
      status: 'overdue',
    },
    {
      id: '4',
      title: 'Kiểm tra 1 tiết: Văn học trung đại',
      type: 'exam',
      classroom: 'Văn 12A1',
      deadline: '2024-12-22T08:00:00',
      status: 'pending',
    },
    {
      id: '5',
      title: 'Quiz: Ngữ pháp tiếng Việt',
      type: 'quiz',
      classroom: 'Văn 12A2',
      deadline: '2024-12-19T12:00:00',
      status: 'pending',
    },
  ];

  const calendarEvents: CalendarEvent[] = [
    {
      date: '2024-12-15',
      type: 'deadline',
      title: 'Bài tập: Viết đoạn văn nghị luận',
      classroom: 'Văn 12A2',
      time: '23:59',
    },
    {
      date: '2024-12-18',
      type: 'quiz',
      title: 'Quiz: Kiểm tra từ vựng tuần 15',
      classroom: 'Văn 12A1',
      time: '10:00',
    },
    {
      date: '2024-12-19',
      type: 'quiz',
      title: 'Quiz: Ngữ pháp tiếng Việt',
      classroom: 'Văn 12A2',
      time: '12:00',
    },
    {
      date: '2024-12-20',
      type: 'deadline',
      title: 'Bài tập về nhà: Phân tích tác phẩm "Truyện Kiều"',
      classroom: 'Văn 12A1',
      time: '23:59',
    },
    {
      date: '2024-12-22',
      type: 'submission',
      title: 'Kiểm tra 1 tiết: Văn học trung đại',
      classroom: 'Văn 12A1',
      time: '08:00',
    },
  ];

  const getFilteredSubmissions = () => {
    const now = new Date();
    const filtered = submissions.filter((sub) => {
      const deadline = new Date(sub.deadline);
      switch (timelineFilter) {
        case 'today':
          return (
            deadline.toDateString() === now.toDateString() ||
            (deadline < now && deadline.toDateString() === now.toDateString())
          );
        case 'week':
          const weekFromNow = new Date(now);
          weekFromNow.setDate(now.getDate() + 7);
          return deadline <= weekFromNow;
        case 'month':
          const monthFromNow = new Date(now);
          monthFromNow.setMonth(now.getMonth() + 1);
          return deadline <= monthFromNow;
        case 'all':
          return true;
        default:
          return true;
      }
    });
    return filtered.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  };

  const getStatusColor = (status: Submission['status']) => {
    switch (status) {
      case 'submitted':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: Submission['status']) => {
    switch (status) {
      case 'submitted':
        return 'Đã nộp';
      case 'overdue':
        return 'Quá hạn';
      case 'pending':
        return 'Chưa nộp';
      default:
        return 'Không xác định';
    }
  };

  const getTypeIcon = (type: Submission['type']) => {
    switch (type) {
      case 'assignment':
        return <FileText className="h-5 w-5" />;
      case 'quiz':
        return <BookOpen className="h-5 w-5" />;
      case 'exam':
        return <CheckCircle className="h-5 w-5" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };

  const getTypeText = (type: Submission['type']) => {
    switch (type) {
      case 'assignment':
        return 'Bài tập';
      case 'quiz':
        return 'Quiz';
      case 'exam':
        return 'Kiểm tra';
      default:
        return 'Bài tập';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDateShort = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
    });
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    return days;
  };

  const getEventsForDate = (day: number | null) => {
    if (day === null) return [];
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return calendarEvents.filter((event) => event.date === dateStr);
  };

  const getEventColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'deadline':
        return 'bg-red-500';
      case 'quiz':
        return 'bg-blue-500';
      case 'submission':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth((prev) => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const monthNames = [
    'Tháng 1',
    'Tháng 2',
    'Tháng 3',
    'Tháng 4',
    'Tháng 5',
    'Tháng 6',
    'Tháng 7',
    'Tháng 8',
    'Tháng 9',
    'Tháng 10',
    'Tháng 11',
    'Tháng 12',
  ];

  const weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  const filteredSubmissions = getFilteredSubmissions();
  const calendarDays = getDaysInMonth(currentMonth);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Tổng quan về các deadline, submission và quiz của bạn</p>
        </div>

        {/* Timeline Filter */}
        <div className="mb-6">
          <div className="flex gap-2">
            {(['today', 'week', 'month', 'all'] as TimelineFilter[]).map((filter) => (
              <Button
                key={filter}
                variant={timelineFilter === filter ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setTimelineFilter(filter)}
              >
                {filter === 'today' && 'Hôm nay'}
                {filter === 'week' && 'Tuần này'}
                {filter === 'month' && 'Tháng này'}
                {filter === 'all' && 'Tất cả'}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Section */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary-600" />
                  Lịch sự kiện
                </h2>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigateMonth('prev')}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium text-gray-700 min-w-[120px] text-center">
                    {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigateMonth('next')}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2 mb-4">
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className="text-center text-sm font-semibold text-gray-600 py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((day, index) => {
                  const events = getEventsForDate(day);
                  const isToday =
                    day !== null &&
                    new Date(
                      currentMonth.getFullYear(),
                      currentMonth.getMonth(),
                      day
                    ).toDateString() === new Date().toDateString();

                  return (
                    <div
                      key={index}
                      className={`min-h-[80px] border border-gray-200 rounded-lg p-2 ${
                        isToday ? 'bg-primary-50 border-primary-300' : 'bg-white'
                      } ${day === null ? 'bg-gray-50' : ''}`}
                    >
                      {day !== null && (
                        <>
                          <div
                            className={`text-sm font-medium mb-1 ${
                              isToday ? 'text-primary-700' : 'text-gray-900'
                            }`}
                          >
                            {day}
                          </div>
                          <div className="space-y-1">
                            {events.slice(0, 2).map((event, eventIndex) => (
                              <div
                                key={eventIndex}
                                className={`text-xs px-1.5 py-0.5 rounded ${getEventColor(
                                  event.type
                                )} text-white truncate`}
                                title={`${event.title} - ${event.classroom}`}
                              >
                                {event.time && `${event.time} - `}
                                {event.title.length > 15
                                  ? `${event.title.substring(0, 15)}...`
                                  : event.title}
                              </div>
                            ))}
                            {events.length > 2 && (
                              <div className="text-xs text-gray-500">
                                +{events.length - 2} sự kiện
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-red-500"></div>
                    <span className="text-gray-600">Deadline</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-blue-500"></div>
                    <span className="text-gray-600">Quiz</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-purple-500"></div>
                    <span className="text-gray-600">Kiểm tra</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Submissions List */}
          <div className="lg:col-span-1">
            <Card>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary-600" />
                Danh sách Submission
              </h2>
              <div className="space-y-3">
                {filteredSubmissions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Không có submission nào</p>
                  </div>
                ) : (
                  filteredSubmissions.map((submission) => (
                    <div
                      key={submission.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="text-primary-600">
                            {getTypeIcon(submission.type)}
                          </div>
                          <span className="text-xs font-medium text-gray-500">
                            {getTypeText(submission.type)}
                          </span>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded border ${getStatusColor(
                            submission.status
                          )}`}
                        >
                          {getStatusText(submission.status)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-2 line-clamp-2">
                        {submission.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                        <GraduationCap className="h-3 w-3" />
                        <span>{submission.classroom}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock className="h-3 w-3" />
                        <span>
                          {submission.status === 'submitted' && submission.submittedAt
                            ? `Đã nộp: ${formatDateShort(submission.submittedAt)}`
                            : `Hạn: ${formatDateShort(submission.deadline)}`}
                        </span>
                      </div>
                      {submission.status === 'pending' && (
                        <Button
                          size="sm"
                          className="w-full mt-3"
                          onClick={() => {
                            // Navigate to exam taking page
                            // Tạm thời hardcode: giả sử submission.id là examId
                            if (submission.type === 'exam') {
                              navigate(`/exam/${submission.id}`);
                            } else {
                              // TODO: Handle other types (assignment, quiz)
                              console.log('Navigate to submission:', submission.id, submission.type);
                            }
                          }}
                        >
                          Làm bài
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Detailed Submissions Table */}
        <Card className="mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary-600" />
            Chi tiết Submissions
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Loại
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Tiêu đề
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Lớp học
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Deadline
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Trạng thái
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((submission) => (
                  <tr
                    key={submission.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="text-primary-600">
                          {getTypeIcon(submission.type)}
                        </div>
                        <span className="text-sm text-gray-700">
                          {getTypeText(submission.type)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-medium text-gray-900">
                        {submission.title}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <GraduationCap className="h-4 w-4" />
                        <span>{submission.classroom}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{formatDate(submission.deadline)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs px-2 py-1 rounded border ${getStatusColor(
                          submission.status
                        )}`}
                      >
                        {getStatusText(submission.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {submission.status === 'pending' ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            // Navigate to exam taking page
                            // Tạm thời hardcode: giả sử submission.id là examId
                            if (submission.type === 'exam') {
                              navigate(`/exam/${submission.id}`);
                            } else {
                              // TODO: Handle other types (assignment, quiz)
                              console.log('Navigate to submission:', submission.id, submission.type);
                            }
                          }}
                        >
                          Làm bài
                        </Button>
                      ) : submission.status === 'submitted' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // TODO: View submission
                            console.log('View submission:', submission.id);
                          }}
                        >
                          Xem
                        </Button>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};


