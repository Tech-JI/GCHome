// GC calendar dated 2026-12-11. Both columns use Monday-based weeks.
// End dates are exclusive, including the all-day calendar export.
export const terms = {
  GC: [
    ['2026-09-14', 'fall'],
    ['2026-12-21', 'winter'],
    ['2027-02-15', 'spring'],
    ['2027-04-26', 'recess'],
    ['2027-05-10', 'summer'],
    ['2027-08-09', 'vacation'],
  ],
  SJTU: [
    ['2026-09-14', 'fall'],
    ['2027-01-18', 'winter'],
    ['2027-02-15', 'spring'],
    ['2027-06-21', 'vacation'],
  ],
} as const;
export const end = '2027-09-06';
export const events = [
  ['2026-09-13', '2026-09-14', '秋季学期注册', 'Fall registration'],
  ['2026-09-14', '2026-09-15', '秋季学期开课', 'Fall classes begin'],
  ['2026-09-20', '2026-09-21', '补上 10 月 2 日课程', 'Make-up classes for Oct 2'],
  ['2026-09-25', '2026-09-28', '中秋节假期', 'Mid-Autumn Festival'],
  ['2026-10-01', '2026-10-08', '国庆节假期', 'National Day break'],
  ['2026-12-14', '2026-12-19', 'GC 秋季考试周', 'GC fall exams'],
  ['2026-12-16', '2026-12-17', '毕业设计答辩与展览', 'Capstone defense & design expo'],
  ['2027-01-01', '2027-01-02', '元旦', 'New Year’s Day'],
  ['2027-01-18', '2027-01-19', '交大寒假开始', 'SJTU winter break begins'],
  ['2027-02-05', '2027-02-06', '除夕', 'Lunar New Year’s Eve'],
  ['2027-02-17', '2027-02-18', '春季学期开课', 'Spring classes begin'],
  ['2027-04-05', '2027-04-06', '清明节', 'Qingming Festival'],
  ['2027-04-08', '2027-04-09', '上海交通大学校庆', 'SJTU anniversary'],
  ['2027-04-26', '2027-04-27', 'GC 春假开始', 'GC spring break begins'],
  ['2027-05-01', '2027-05-02', '劳动节', 'Labour Day'],
  ['2027-05-10', '2027-05-11', 'GC 夏季学期第一周开始', 'GC summer week 1 begins'],
  ['2027-06-09', '2027-06-10', '端午节', 'Dragon Boat Festival'],
  ['2027-06-22', '2027-06-23', '交大春季学期最后一天', 'Last day of SJTU spring semester'],
  ['2027-08-02', '2027-08-07', 'GC 夏季考试周', 'GC summer exams'],
  ['2027-08-04', '2027-08-05', '毕业设计答辩与展览', 'Capstone defense & design expo'],
  ['2027-08-06', '2027-08-07', 'GC 本科毕业典礼', 'GC undergraduate commencement'],
  ['2027-08-15', '2027-08-16', '学位授予日', 'Degree awarding day'],
] as const;

export function termAt(school: keyof typeof terms, day: string) {
  const schedule = terms[school];
  const i = schedule.findLastIndex(([from]) => from <= day);
  if (i < 0 || day >= end) return;
  const [start, name] = schedule[i]!;
  const until = schedule[i + 1]?.[0] ?? end;
  const weeks = (d: string) => Math.floor((Date.parse(d) - Date.parse(start)) / 604800000);
  return {
    name,
    week: weeks(day) + 1,
    count: weeks(until),
    until,
    teaching: ['spring', 'summer', 'fall'].includes(name),
  };
}
