import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { ArrowLeft, Download, X } from 'lucide-react';
import { downloadICSFile, type CalendarEventForExport } from '../../../utils/calendarExport';

type ExportEventType = 'all' | 'deadline' | 'quiz' | 'exam';
type ExportTimePeriod = 'week' | 'month' | 'sixtyDays' | 'custom';

interface CalendarEvent {
  date: string; // YYYY-MM-DD
  type: 'deadline' | 'submission' | 'quiz';
  title: string;
  classroom: string;
  time?: string;
}

interface Submission {
  id: string;
  title: string;
  type: 'assignment' | 'quiz' | 'exam';
  classroom: string;
  deadline: string;
  status: 'pending' | 'submitted' | 'overdue';
  submittedAt?: string;
}

// Hardcoded data - sẽ được thay thế bằng API call sau
const HARDCODED_CALENDAR_EVENTS: CalendarEvent[] = [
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

const HARDCODED_SUBMISSIONS: Submission[] = [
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

export const ExportCalendar: React.FC = () => {
  const navigate = useNavigate();
  const [exportFilter, setExportFilter] = useState<{
    eventType: ExportEventType;
    timePeriod: ExportTimePeriod;
    customStartDate?: string;
    customEndDate?: string;
  }>({
    eventType: 'all',
    timePeriod: 'month',
  });

  const getTypeTextFromEventType = (type: CalendarEvent['type']): string => {
    switch (type) {
      case 'deadline':
        return 'Deadline';
      case 'quiz':
        return 'Quiz';
      case 'submission':
        return 'Kiểm tra';
      default:
        return 'Sự kiện';
    }
  };

  const getEventsForExport = (): CalendarEventForExport[] => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    // Calculate date range based on time period
    switch (exportFilter.timePeriod) {
      case 'week':
        startDate = new Date(now);
        endDate = new Date(now);
        endDate.setDate(now.getDate() + 7);
        break;
      case 'month':
        startDate = new Date(now);
        endDate = new Date(now);
        endDate.setMonth(now.getMonth() + 1);
        break;
      case 'sixtyDays':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 30); // Recent 30 days
        endDate = new Date(now);
        endDate.setDate(now.getDate() + 60); // Next 60 days
        break;
      case 'custom':
        if (exportFilter.customStartDate && exportFilter.customEndDate) {
          startDate = new Date(exportFilter.customStartDate);
          endDate = new Date(exportFilter.customEndDate);
        } else {
          startDate = new Date(now);
          endDate = new Date(now);
          endDate.setMonth(now.getMonth() + 1);
        }
        break;
      default:
        startDate = new Date(now);
        endDate = new Date(now);
        endDate.setMonth(now.getMonth() + 1);
    }

    // Filter events based on type and date range
    const eventsToExport: CalendarEventForExport[] = [];

    HARDCODED_CALENDAR_EVENTS.forEach((event) => {
      const eventDate = new Date(event.date);
      if (eventDate < startDate || eventDate > endDate) {
        return;
      }

      // Filter by event type
      if (exportFilter.eventType !== 'all') {
        if (exportFilter.eventType === 'deadline' && event.type !== 'deadline') return;
        if (exportFilter.eventType === 'quiz' && event.type !== 'quiz') return;
        if (exportFilter.eventType === 'exam' && event.type !== 'submission') return;
      }

      // Find corresponding submission for more details
      const submission = HARDCODED_SUBMISSIONS.find((s) => s.title === event.title);
      const deadlineDate = submission ? new Date(submission.deadline) : eventDate;

      // Set time if available
      if (event.time) {
        const [hours, minutes] = event.time.split(':').map(Number);
        deadlineDate.setHours(hours, minutes, 0, 0);
      } else {
        deadlineDate.setHours(23, 59, 59, 0); // Default to end of day
      }

      // End date is 1 hour after start (or end of day for deadlines)
      const endDateTime = new Date(deadlineDate);
      if (event.type === 'deadline') {
        endDateTime.setHours(23, 59, 59, 0);
      } else {
        endDateTime.setHours(deadlineDate.getHours() + 1);
      }

      eventsToExport.push({
        title: event.title,
        description: `${event.classroom} - ${getTypeTextFromEventType(event.type)}`,
        startDate: deadlineDate,
        endDate: endDateTime,
        location: event.classroom,
      });
    });

    return eventsToExport;
  };

  const handleExportCalendar = () => {
    const events = getEventsForExport();
    if (events.length === 0) {
      alert('Không có sự kiện nào để xuất trong khoảng thời gian đã chọn.');
      return;
    }

    const filename = `edugen-calendar-${new Date().toISOString().split('T')[0]}.ics`;
    downloadICSFile(events, filename);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="mb-4 flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Xuất lịch</h1>
          <p className="text-gray-600">Xuất các sự kiện lịch của bạn ra file .ics để import vào các ứng dụng lịch</p>
        </div>

        <Card>
          <div className="space-y-6">
            {/* Events to export */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Sự kiện cần xuất
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'all', label: 'Tất cả sự kiện' },
                  { value: 'deadline', label: 'Sự kiện deadline' },
                  { value: 'quiz', label: 'Sự kiện quiz' },
                  { value: 'exam', label: 'Sự kiện kiểm tra' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="eventType"
                      value={option.value}
                      checked={exportFilter.eventType === option.value}
                      onChange={(e) =>
                        setExportFilter({ ...exportFilter, eventType: e.target.value as ExportEventType })
                      }
                      className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Time period */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Khoảng thời gian
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'week', label: 'Tuần này' },
                  { value: 'month', label: 'Tháng này' },
                  { value: 'sixtyDays', label: '30 ngày gần đây và 60 ngày tới' },
                  { value: 'custom', label: 'Tùy chọn (chọn ngày)' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="timePeriod"
                      value={option.value}
                      checked={exportFilter.timePeriod === option.value}
                      onChange={(e) =>
                        setExportFilter({ ...exportFilter, timePeriod: e.target.value as ExportTimePeriod })
                      }
                      className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>

              {/* Custom date range */}
              {exportFilter.timePeriod === 'custom' && (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Từ ngày
                    </label>
                    <input
                      type="date"
                      value={exportFilter.customStartDate || ''}
                      onChange={(e) =>
                        setExportFilter({ ...exportFilter, customStartDate: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Đến ngày
                    </label>
                    <input
                      type="date"
                      value={exportFilter.customEndDate || ''}
                      onChange={(e) =>
                        setExportFilter({ ...exportFilter, customEndDate: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Info text */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Lưu ý:</strong> File .ics có thể được import vào Google Calendar, Outlook, Apple Calendar và các ứng dụng lịch khác.
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <Button variant="outline" onClick={() => navigate('/dashboard')}>
                Hủy
              </Button>
              <Button onClick={handleExportCalendar} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Xuất
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

