import { events } from '../data/calendar';
import type { APIRoute } from 'astro';

export const getStaticPaths = () => ['zh', 'en'].map((lang) => ({ params: { lang } }));
export const GET: APIRoute = ({ params }) => {
  const compact = (date: string) => date.replaceAll('-', '');
  return new Response(
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TechJI//GCHome//EN',
      ...events.flatMap(([from, to, zh, en], i) => [
        'BEGIN:VEVENT',
        'UID:gc-' + compact(from) + '-' + i + '@gchome',
        'DTSTAMP:20261211T000000Z',
        'DTSTART;VALUE=DATE:' + compact(from),
        'DTEND;VALUE=DATE:' + compact(to),
        'SUMMARY:' + (params.lang === 'zh' ? zh : en),
        'END:VEVENT',
      ]),
      'END:VCALENDAR',
      '',
    ].join('\r\n'),
    { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } },
  );
};
