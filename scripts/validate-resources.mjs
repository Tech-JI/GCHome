import assert from 'node:assert/strict';
import data from '../src/data/catalog/resources.json' with { type: 'json' };
import { categories } from '../src/types/resource.ts';
import { terms, events, end } from '../src/data/calendar.ts';
const ids = new Set();
const day = (d) =>
  /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const bilingual = (value) =>
  ['en', 'zh'].every((lang) => typeof value?.[lang] === 'string' && value[lang].trim());
for (const r of data) {
  const check = (v, msg) => assert.ok(v, r.id + ' / ' + msg);
  check(/^[a-z0-9-]+$/.test(r.id) && !ids.has(r.id), 'unique id');
  ids.add(r.id);
  check(bilingual(r.title) && bilingual(r.description), 'translations');
  for (const field of ['entryNote', 'appPath']) if (r[field] != null) check(bilingual(r[field]), field);
  check(categories.includes(r.category), 'category');
  check(['GC', 'SJTU', 'TechJI'].includes(r.provider), 'provider');
  check(['web', 'tool', 'portal', 'app', 'wechat', 'miniProgram'].includes(r.accessType), 'access');
  check(['none', 'unknown', 'jAccount', 'WeChat'].includes(r.authentication), 'authentication');
  check(Array.isArray(r.keywords) && r.keywords.every((s) => typeof s === 'string' && s.trim()), 'keywords');
  check(['active', 'archived', 'pending'].includes(r.status), 'status');
  check(day(r.lastVerified) || (r.lastVerified === null && r.status !== 'active'), 'verification date');
  check(r.source && !(r.status === 'active' && r.source === 'user-provided-planning-brief'), 'source');
  if (['wechat', 'miniProgram'].includes(r.accessType)) check(r.wechatId, 'WeChat identifier');
  else if (r.accessType === 'tool') check(r.id === 'jwb-dining' && !r.url && r.authentication === 'none', 'dining tool');
  else check(!!r.url, 'URL');
  if (r.accessType === 'app') check(r.appPath || (r.status === 'pending' && r.entryNote), 'app path');
  for (const url of [
    r.url,
    r.relatedGuide,
    r.source === 'user-provided-planning-brief' ? null : r.source,
  ].filter(Boolean)) {
    const u = new URL(url);
    check(
      (u.protocol === 'https:' || url === 'http://nimo.sjtu.edu.cn/') &&
        !u.username &&
        !u.password &&
        !/[?&]utm_/i.test(url),
      'public URL',
    );
  }
}
for (const schedule of Object.values(terms)) {
  let prev = '';
  for (const [start] of schedule) {
    assert(day(start) && start > prev && start < end && new Date(start).getUTCDay() === 1, start);
    prev = start;
  }
}
events.forEach(([a, b, zh, en], i) =>
  assert(day(a) && day(b) && a < b && zh && en && (!i || a >= events[i - 1][0]), a),
);
console.log(data.length + ' resources and ' + events.length + ' dates validated.');
