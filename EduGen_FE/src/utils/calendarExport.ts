/**
 * Utility functions for exporting calendar events to .ics format
 */

export interface CalendarEventForExport {
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  url?: string;
}

/**
 * Format date to iCalendar format (YYYYMMDDTHHMMSSZ)
 */
function formatICalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

/**
 * Escape special characters in iCalendar text
 */
function escapeICalText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Generate unique ID for calendar event
 */
function generateUID(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}@edugen.fpt.edu.vn`;
}

/**
 * Generate .ics file content from calendar events
 */
export function generateICSContent(events: CalendarEventForExport[]): string {
  const now = new Date();
  const nowFormatted = formatICalDate(now);

  let icsContent = `BEGIN:VCALENDAR\r\n`;
  icsContent += `VERSION:2.0\r\n`;
  icsContent += `PRODID:-//EduGen//EduGen Calendar//EN\r\n`;
  icsContent += `CALSCALE:GREGORIAN\r\n`;
  icsContent += `METHOD:PUBLISH\r\n`;

  events.forEach((event) => {
    const uid = generateUID();
    const startDate = formatICalDate(event.startDate);
    const endDate = formatICalDate(event.endDate);
    const title = escapeICalText(event.title);
    const description = event.description ? escapeICalText(event.description) : '';
    const location = event.location ? escapeICalText(event.location) : '';

    icsContent += `BEGIN:VEVENT\r\n`;
    icsContent += `UID:${uid}\r\n`;
    icsContent += `DTSTAMP:${nowFormatted}\r\n`;
    icsContent += `DTSTART:${startDate}\r\n`;
    icsContent += `DTEND:${endDate}\r\n`;
    icsContent += `SUMMARY:${title}\r\n`;
    if (description) {
      icsContent += `DESCRIPTION:${description}\r\n`;
    }
    if (location) {
      icsContent += `LOCATION:${location}\r\n`;
    }
    if (event.url) {
      icsContent += `URL:${event.url}\r\n`;
    }
    icsContent += `STATUS:CONFIRMED\r\n`;
    icsContent += `SEQUENCE:0\r\n`;
    icsContent += `END:VEVENT\r\n`;
  });

  icsContent += `END:VCALENDAR\r\n`;

  return icsContent;
}

/**
 * Download .ics file
 */
export function downloadICSFile(events: CalendarEventForExport[], filename: string = 'edugen-calendar.ics'): void {
  const icsContent = generateICSContent(events);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

