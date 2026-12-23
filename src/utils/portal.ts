import { benefits, defaults, resource, resources } from '../data/resources';
import { categories, type Resource } from '../types/resource';
import { events, termAt } from '../data/calendar';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const root = document.documentElement;
const en = root.lang === 'en',
  lang = en ? 'en' : 'zh';
const t = (zh: string, eng: string) => (en ? eng : zh);
const query = $<HTMLInputElement>('#query'),
  dialog = $<HTMLDialogElement>('dialog');
const body = $('#body'),
  actions = $('#actions'),
  results = $('#results');
const template = $<HTMLTemplateElement>('#row');
function element<K extends keyof HTMLElementTagNameMap>(tag: K, label = '', cls = '') {
  const node = document.createElement(tag);
  node.textContent = label;
  node.className = cls;
  return node;
}
function button(label: string, fn: () => void, cls = '') {
  const b = element('button', label, cls);
  b.onclick = fn;
  return b;
}
function link(label: string, url: string) {
  const a = element('a', label);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
function store(key: string, value: string) {
  try {
    localStorage.setItem('gc.' + key, value);
  } catch {
    /* Private windows can use session state. */
  }
}
function read(key: string, start: string[]): string[] {
  try {
    const ids = JSON.parse(localStorage.getItem('gc.' + key) ?? 'null');
    if (Array.isArray(ids)) return [...new Set<string>(ids.filter((id) => resource(id)))];
  } catch {
    /* Fall back to defaults. */
  }
  return [...start];
}
let shortcuts = read('quick', defaults).slice(0, 8);
const saved = new Set(read('saved', []));
$('#theme').onclick = () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = theme;
  store('theme', theme);
};
function modal(title: string) {
  $('#modal-title').textContent = title;
  body.replaceChildren();
  actions.replaceChildren();
  dialog.showModal();
  body.scrollTop = 0;
}
$('#close').onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (
    e.target === dialog &&
    !(
      e.clientX >= dialog.offsetLeft &&
      e.clientX <= dialog.offsetLeft + dialog.offsetWidth &&
      e.clientY >= dialog.offsetTop &&
      e.clientY <= dialog.offsetTop + dialog.offsetHeight
    )
  )
    dialog.close();
};
function quick() {
  const wrap = $('#shortcuts');
  wrap.replaceChildren(
    ...shortcuts.map((id) => {
      const r = resource(id);
      const a = link('', r.url!);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const use = document.createElementNS(svg.namespaceURI, 'use');
      use.setAttribute('href', '#icon-' + (defaults.includes(id) ? id : r.category));
      svg.append(use);
      svg.setAttribute('aria-hidden', 'true');
      const labels: Record<string, string> = {
        'sjtu-canvas': 'Canvas',
        'sjtu-library': t('图书馆', 'Library'),
        'sjtu-mail': t('交大邮箱', 'Mail'),
        'gc-registration': t('GC 选课', innerWidth < 540 ? 'Enroll' : 'Registration'),
        'sjtu-map': t('校园地图', 'Map'),
        'sjtu-sports': t('体育预约', 'Sports'),
      };
      a.append(svg, element('span', labels[id] ?? r.title[lang]));
      a.title = r.title[lang];
      return a;
    }),
  );
}
quick();
const normalize = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[_-]+/g, '');
const index = resources.map(
  (r) =>
    [
      r,
      normalize(
        [
          r.title.zh,
          r.title.en,
          r.description.zh,
          r.description.en,
          r.provider,
          r.wechatId,
          ...r.keywords,
        ].join('|'),
      ),
    ] as const,
);
function search(input: string) {
  const words = input.trim().split(/\s+/).map(normalize);
  const phrase = normalize(input.trim());
  const score = (r: Resource) => {
    const titles = [r.title.zh, r.title.en].map(normalize);
    if (titles.includes(phrase)) return 3;
    if (r.keywords.map(normalize).includes(phrase)) return 2;
    return titles.some(s => s.includes(phrase)) ? 1 : 0;
  };
  const matches = index.filter(([, s]) => words.every((w) => s.includes(w))).map(([r]) => r);
  return phrase ? matches.sort((a,b) => score(b) - score(a)) : matches;
}
$('#edit').onclick = () => {
  modal(t('自定义快捷入口', 'Customize shortcuts'));
  let ids = shortcuts.slice();
  const field = element('input');
  field.placeholder = t('搜索直达服务', 'Search direct links');
  field.type = 'search';
  const chips = element('div', '', 'chips'),
    list = element('div', '', 'choices'),
    count = element('p');
  const confirm = button(
    t('保存', 'Save'),
    () => {
      shortcuts = ids;
      store('quick', JSON.stringify(ids));
      quick();
      dialog.close();
    },
    'primary',
  );
  function refresh() {
    count.textContent =
      ids.length +
      '/8 · ' +
      t('按选择顺序排列，点击已选项移除', 'In selection order. Select again to remove.');
    confirm.disabled = !ids.length;
    chips.replaceChildren(
      ...ids.map((id) =>
        button(resource(id).title[lang] + ' ×', () => {
          ids = ids.filter((x) => x !== id);
          refresh();
        }),
      ),
    );
    list.replaceChildren(
      ...search(field.value)
        .filter((r) => r.accessType === 'web' && r.url && !ids.includes(r.id))
        .map((r) => {
          const b = button('+ ' + r.title[lang], () => {
            ids.push(r.id);
            refresh();
          });
          b.disabled = ids.length >= 8;
          return b;
        }),
    );
    if (!list.children.length) list.append(element('p', t('没有匹配的直达服务', 'No matching direct links')));
  }
  field.oninput = refresh;
  body.append(count, chips, field, list);
  actions.append(
    button(t('恢复默认', 'Restore defaults'), () => {
      ids = defaults.slice();
      field.value = '';
      refresh();
    }),
    confirm,
  );
  refresh();
};

let today = '';
const termNames = {
  fall: t('秋季学期', 'Fall'),
  winter: t('寒假', 'Winter break'),
  spring: t('春季学期', 'Spring'),
  summer: t('夏季学期', 'Summer'),
  recess: t('春假', 'Spring break'),
  vacation: t('暑假', 'Summer break'),
};
function weeks(container: HTMLElement, day: string) {
  container.replaceChildren();
  for (const school of ['GC', 'SJTU'] as const) {
    const info = termAt(school, day);
    const row = element('div', '', 'week');
    row.append(element('strong', school));
    if (school === 'SJTU' && day >= '2027-06-21' && day <= '2027-06-22')
      row.append(element('span', t('学期末', 'Term end')), element('div'), element('b', '06/22'));
    else if (!info) row.append(element('span', t('暂无该学期校历', 'Calendar unavailable')));
    else {
      row.append(element('span', termNames[info.name]));
      const track = element('div', '', 'track');
      for (let i = 0; i < info.count; i++) track.append(element('i', '', i < info.week ? 'filled' : ''));
      row.append(
        track,
        element(
          'b',
          info.teaching
            ? t('第 ' + info.week + ' 周', 'Week ' + info.week)
            : t('至 ', 'Until ') +
                new Date(Date.parse(info.until) - 86400000).toISOString().slice(5, 10).replace('-', '/'),
        ),
      );
    }
    container.append(row);
  }
}
function dates(container: HTMLElement, all = false) {
  container.replaceChildren();
  for (const [start, , zh, eng] of events
    .filter((e) => all || e[1] > today)
    .slice(0, all ? events.length : 3)) {
    const row = element('div', '', 'event');
    const delta = Math.round((Date.parse(start) - Date.parse(today)) / 86400000);
    const left = delta === 0 ? t('今天', 'Today') : delta < 0 ? '' : t(delta + ' 天后', 'In ' + delta + 'd');
    row.append(
      element('time', (all ? start : start.slice(5)).replaceAll('-', '/')),
      element('span', t(zh, eng)),
      element('small', left),
    );
    container.append(row);
  }
  if (!container.children.length) container.append(element('p', t('暂无后续日程', 'No upcoming events')));
}
function clock() {
  const now = new Date(Date.now() + 8 * 3600000);
  const hour = now.getUTCHours();
  const greeting =
    hour < 5
      ? t('夜深了，同学', 'Good evening')
      : hour < 12
        ? t('上午好，同学', 'Good morning')
        : hour < 18
          ? t('下午好，同学', 'Good afternoon')
          : t('晚上好，同学', 'Good evening');
  $('#greeting').textContent = greeting;
  today = now.toISOString().slice(0, 10);
  $('#date').textContent = now
    .toLocaleDateString(en ? 'en-US' : 'zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
      timeZone: 'UTC',
    })
    .replace('星期', '  星期');
  weeks($('#weeks'), today);
  dates($('#upcoming'));
}
clock();
setInterval(clock, 60000);
function calendar() {
  modal(t('学术日历', 'Academic calendar') + ' · 2026/27');
  const day = element('input');
  day.type = 'date';
  day.value = today;
  day.setAttribute('aria-label', t('查询日期', 'Select date'));
  const summary = element('div'),
    list = element('div');
  day.oninput = () => weeks(summary, day.value);
  weeks(summary, today);
  dates(list, true);
  body.append(
    day,
    summary,
    element(
      'p',
      t(
        '两列周次均取自 GC 院历。日期选择器用于查询教学周。',
        'Both week counts follow the GC calendar. Choose a date to check its week.',
      ),
    ),
    list,
  );
  const ics = '/' + lang + '.ics';
  const download = element('a', t('下载 ICS', 'Download ICS'));
  download.href = ics;
  download.download = 'GCHome-' + lang + '.ics';
  const subscribe = element('a', t('订阅日程', 'Subscribe'));
  subscribe.href = 'webcal://' + location.host + ics;
  actions.append(link(t('院历原文', 'Source PDF'), resource('gc-calendar-pdf').url!), download, subscribe);
}
$('#calendar').onclick = $('#schedule').onclick = calendar;

function row(r: Resource) {
  const item = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
  const star = item.querySelector('button')!,
    open = item.querySelector('a')!;
  item.querySelector('strong')!.textContent = r.title[lang];
  const desc = item.querySelector('small')!;
  desc.textContent = r.provider + ' · ' + r.description[lang];
  const refresh = () => {
    star.setAttribute('aria-pressed', String(saved.has(r.id)));
    star.setAttribute(
      'aria-label',
      (saved.has(r.id) ? t('移除收藏', 'Unsave') : t('收藏', 'Save')) + ' ' + r.title[lang],
    );
  };
  refresh();
  star.onclick = () => {
    if (saved.has(r.id)) saved.delete(r.id);
    else saved.add(r.id);
    store('saved', JSON.stringify([...saved]));
    refresh();
    if (location.hash === '#saved' && !query.value) render();
  };
  if (r.wechatId) {
    desc.textContent += ' · ' + r.wechatId;
    open.replaceWith(
      button(t('复制微信号', 'Copy ID'), async () => {
        try {
          await navigator.clipboard.writeText(r.wechatId!);
          desc.textContent = t('已复制 ', 'Copied ') + r.wechatId;
        } catch {
          window.prompt(t('复制微信号', 'Copy WeChat ID'), r.wechatId);
        }
      }),
    );
  } else {
    if (r.appPath || r.entryNote) desc.textContent += ' · ' + (r.appPath ?? r.entryNote)![lang];
    if (r.accessType === 'app' && !r.appPath)
      desc.textContent = t(
        '交我办 · 登录后搜索相关关键词，应用名称和路径待确认。',
        'My SJTU · Search by keyword after sign-in. App and path unconfirmed.',
      );
    open.href = r.url!;
    open.querySelector('span')!.textContent =
      r.accessType === 'web'
        ? t('打开', 'Open')
        : r.accessType === 'app'
          ? t('交我办', 'My SJTU')
          : t('公共入口', 'Portal');
    open.setAttribute('aria-label', open.textContent + ' ' + r.title[lang]);
  }
  return item;
}
const tabs = Array.from(document.querySelectorAll<HTMLAnchorElement>('.filters a'));
const current = () => location.hash.slice(1) || 'home';
let filter = '';
function render() {
  const compact = matchMedia('(max-width: 760px)').matches;
  query.placeholder = compact
    ? t('搜索校园资源…', 'Search resources…')
    : t('搜索服务、课程、校园资源…', 'Search campus resources…');
  const cat = current(),
    q = query.value.trim(),
    home = cat === 'home' && !q;
  document.body.classList.toggle('browsing', !home);
  $('#directory').hidden = home;
  $<HTMLAnchorElement>('#locale').hash = location.hash;
  document
    .querySelectorAll<HTMLAnchorElement>('nav a')
    .forEach((a) =>
      a.classList.toggle('active', a.hash === (home ? '#home' : !q && cat === 'saved' ? '#saved' : '#all')),
    );
  if (home) return;
  const selected = tabs.find((a) => a.hash === '#' + cat);
  tabs.forEach((a) => a.classList.toggle('active', q ? a.hash === '#all' : selected === a));
  let rows = q
    ? search(q)
    : resources.filter((r) =>
        cat === 'saved' ? saved.has(r.id) : !categories.some((c) => c === cat) || r.category === cat,
      );
  const sub = $('#subfilters');
  sub.replaceChildren();
  const groups: Record<string, [string, (r: Resource) => boolean][]> = {
    services: [[t('交我办', 'My SJTU'), (r) => r.accessType === 'app']],
    digital: [[t('数字权益', 'Digital benefits'), (r) => benefits.includes(r.id)]],
    community: [
      ['TechJI', (r) => r.provider === 'TechJI'],
      [t('微信公众号', 'WeChat'), (r) => !!r.wechatId],
    ],
    opportunities: [
      [t('科研', 'Research'), (r) => ['gc-research', 'sjtu-innovation'].includes(r.id)],
      [t('交流', 'Exchange'), (r) => r.id === 'gc-ipo'],
      [t('就业', 'Careers'), (r) => r.id.endsWith('career')],
    ],
  };
  if (!q && cat === 'digital' && filter)
    sub.append(
      element(
        'small',
        t(
          '使用校内账号查看可用授权，计算资源的项目申请条件以平台说明为准。',
          'Check licenses with your university account. See the computing platform for project eligibility.',
        ),
      ),
    );
  if (!q)
    for (const [name, test] of groups[cat] ?? []) {
      sub.append(
        button(
          name,
          () => {
            filter = filter === name ? '' : name;
            render();
          },
          filter === name ? 'active' : '',
        ),
      );
      if (filter === name) rows = cat === 'digital' ? resources.filter(test) : rows.filter(test);
    }
  $('#dirTitle').textContent =
    (q ? t('搜索结果', 'Results') : (selected?.textContent ?? t('资源目录', 'Directory'))) +
    ' / ' +
    rows.length;
  results.replaceChildren(...rows.map(row));
  if (!rows.length)
    results.append(
      element(
        'p',
        cat === 'saved' && !q
          ? t('点击资源旁的星标，即可在这里找到它。', 'Star a resource to see it here.')
          : t('未找到资源，试试其他关键词。', 'No matches. Try a different keyword.'),
      ),
    );
}
window.addEventListener('hashchange', () => {
  query.value = '';
  filter = '';
  render();
  window.scrollTo(0, 0);
});
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', () => {
    query.value = '';
    filter = '';
    if (current() === a.hash.slice(1)) {
      render();
      window.scrollTo(0, 0);
    }
  }),
);
window.addEventListener('resize', () => {
  quick();
  render();
});
let composing = false;
query.addEventListener('compositionstart', () => {
  composing = true;
});
query.addEventListener('compositionend', () => {
  composing = false;
  filter = '';
  render();
});
query.oninput = () => {
  if (!composing) {
    filter = '';
    render();
  }
};
$('#search').onsubmit = (e) => {
  e.preventDefault();
  if (!query.value.trim()) location.hash = 'all';
  else results.querySelector('a,button')?.scrollIntoView({ block: 'nearest' });
};
document.querySelectorAll<HTMLElement>('[data-query]').forEach(
  (b) =>
    (b.onclick = () => {
      query.value = b.dataset.query!;
      render();
      query.focus();
    }),
);
window.addEventListener('keydown', (e) => {
  if (dialog.open) return;
  if (e.key === '/' && document.activeElement !== query) {
    e.preventDefault();
    query.focus();
  }
  if (e.key === 'Escape') {
    query.value = '';
    query.blur();
    render();
  }
});
render();
