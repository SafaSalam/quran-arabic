// A repeating calendar event is a reminder that needs no server or account.
const MINUTES = 10;
const TITLE = 'One verse of Quranic Arabic';
const compact = (day, time) => `${day.replaceAll('-', '')}T${time.replace(':', '')}00`;

function endOf(day, time) {
  const end = new Date(Date.parse(`${day}T${time}:00Z`) + MINUTES * 6e4).toISOString();
  return compact(end.slice(0, 10), end.slice(11, 16));
}

const details = (url) => `Five minutes, or two on a busy day. ${url}`;

export function calendarFile({ day, time, url, id }) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//quran-arabic//EN', 'BEGIN:VEVENT',
    `UID:${id}@quran-arabic`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${compact(day, time)}`, `DTEND:${endOf(day, time)}`, 'RRULE:FREQ=DAILY',
    `SUMMARY:${TITLE}`, `DESCRIPTION:${details(url).replace(/([,;\\])/g, '\\$1')}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${TITLE}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

export function googleCalendarLink({ day, time, url }) {
  const query = new URLSearchParams({
    action: 'TEMPLATE', text: TITLE, details: details(url),
    dates: `${compact(day, time)}/${endOf(day, time)}`, recur: 'RRULE:FREQ=DAILY',
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}
