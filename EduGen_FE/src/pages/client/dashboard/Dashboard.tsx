import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import {
  Calendar,
  FileText,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Download,
  Upload,
  ListChecks,
} from 'lucide-react';
import { useStudentSubmissions } from '../../../hooks/useStudentSubmissions';
import type { StudentSubmissionResponse } from '../../../types/dashboard';

type TimelineFilter = 'today' | 'week' | 'month' | 'all';

interface Submission {
  id: string;
  title: string;
  type: 'assignment' | 'quiz' | 'exam';
  classroom: string;
  classroomId: number;
  deadline: string;
  status: 'pending' | 'submitted' | 'overdue' | 'in_progress';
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
  const [showSubmissionsList, setShowSubmissionsList] = useState(true);
  const [submissionsLimit, setSubmissionsLimit] = useState(3);

  // Fetch submissions from API
  const { submissions: apiSubmissions, isLoading: isLoadingSubmissions, error: submissionsError } = useStudentSubmissions(timelineFilter);

  // Map API response to local Submission interface
  const submissions: Submission[] = useMemo(() => {
    return apiSubmissions.map((sub: StudentSubmissionResponse) => {
      // Map enum type (ASSIGNMENT/QUIZ/EXAM) sang lowercase (assignment/quiz/exam)
      const typeMap: Record<string, 'assignment' | 'quiz' | 'exam'> = {
        'ASSIGNMENT': 'assignment',
        'QUIZ': 'quiz',
        'EXAM': 'exam',
      };
      
      return {
        id: sub.id.toString(),
        title: sub.title,
        type: typeMap[sub.type] || 'exam',
        classroom: sub.classroomName,
        classroomId: sub.classroomId,
        deadline: sub.deadline,
        status: sub.status,
        submittedAt: sub.submittedAt,
      };
    });
  }, [apiSubmissions]);

  // Generate calendar events from submissions
  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return submissions.map((sub) => {
      const deadlineDate = new Date(sub.deadline);
      const dateStr = deadlineDate.toISOString().split('T')[0];
      const timeStr = deadlineDate.toTimeString().split(' ')[0].substring(0, 5);

      let eventType: 'deadline' | 'submission' | 'quiz' = 'deadline';
      if (sub.type === 'quiz') {
        eventType = 'quiz';
      } else if (sub.type === 'exam') {
        eventType = 'submission';
      }

      return {
        date: dateStr,
        type: eventType,
        title: sub.title,
        classroom: sub.classroom,
        time: timeStr,
      };
    });
  }, [submissions]);

  // Submissions đã được filter từ API, không cần filter lại ở frontend
  const filteredSubmissions = submissions;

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

  const calendarDays = getDaysInMonth(currentMonth);
  const displayedSubmissions = filteredSubmissions.slice(0, submissionsLimit);
  const hasMoreSubmissions = filteredSubmissions.length > submissionsLimit;

  // Show loading or error state if needed (sau tất cả hooks)
  if (isLoadingSubmissions && apiSubmissions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-gray-600">Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    );
  }

  if (submissionsError && apiSubmissions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <p className="text-red-600">Lỗi: {submissionsError}</p>
          </div>
        </div>
      </div>
    );
  }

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
                  <Link to="/dashboard/export-calendar">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <Download className="h-4 w-4" />
                      Xuất lịch
                    </Button>
                  </Link>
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

          {/* Submissions List - Recently Accessed Items Style */}
          <div className="lg:col-span-1">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary-600" />
                Danh sách Submission
              </h2>
                <button
                  onClick={() => {
                    if (showSubmissionsList) {
                      // Khi collapse, reset về 3 items
                      setSubmissionsLimit(3);
                    }
                    setShowSubmissionsList(!showSubmissionsList);
                  }}
                  className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                  aria-label={showSubmissionsList ? 'Thu gọn' : 'Mở rộng'}
                >
                  {showSubmissionsList ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
              </div>
              {showSubmissionsList && (
                <div className="space-y-2">
                  {displayedSubmissions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                    <p>Không có submission nào</p>
                  </div>
                ) : (
                    <>
                      {displayedSubmissions.map((submission) => (
                    <div
                      key={submission.id}
                          className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => {
                            if ((submission.status === 'pending' || submission.status === 'in_progress') && submission.type === 'exam') {
                              navigate(`/exam/${submission.id}`);
                            } else if (submission.status === 'submitted') {
                              // TODO: Navigate to review page
                              console.log('View submission:', submission.id);
                            }
                          }}
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            {submission.type === 'quiz' ? (
                              <ListChecks className="h-5 w-5 text-orange-500" />
                            ) : submission.type === 'assignment' ? (
                              <Upload className="h-5 w-5 text-orange-500" />
                            ) : (
                              <CheckCircle className="h-5 w-5 text-orange-500" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-orange-600 text-sm mb-1 line-clamp-2">
                              {submission.title}
                            </h3>
                            <p className="text-xs text-gray-500 line-clamp-1">
                              {submission.classroom}
                            </p>
                          </div>
                        </div>
                      ))}
                      {hasMoreSubmissions ? (
                        <button
                          onClick={() => setSubmissionsLimit(filteredSubmissions.length)}
                          className="w-full mt-2 py-2 px-4 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          Hiển thị thêm ({filteredSubmissions.length - submissionsLimit} bài)
                        </button>
                      ) : submissionsLimit > 3 && filteredSubmissions.length > 3 ? (
                        <button
                          onClick={() => setSubmissionsLimit(3)}
                          className="w-full mt-2 py-2 px-4 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          Thu gọn lại
                        </button>
                      ) : null}
                    </>
                      )}
                    </div>
                )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};


