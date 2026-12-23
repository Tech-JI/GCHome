import { actions, body, button, dialog, element, en, modal, t } from './ui';

type Hall = {
  id: number;
  name: string;
  isOpen: number;
  note: string | null;
  rate: number | null;
};
type Zone = {
  name: string;
  isOpen: number;
  closeDesc: string | null;
  latest?: { rate: number; time: string } | null;
};
type Details = { scheduleDesc: string; subs: Zone[] };
const names: Record<number, string> = {
  100: '第一餐饮大楼',
  200: '第二餐饮大楼',
  300: '第三餐饮大楼',
  400: '第四餐饮大楼',
  500: '第五餐饮大楼',
  600: '第六餐饮大楼',
  700: '第七餐饮大楼',
  800: '哈乐餐厅',
};

const nameOf = (h: Hall) => (en ? h.name : (names[h.id] ?? h.name));
function meter(rate: number | null, off: string) {
  const valid = rate !== null && Number.isFinite(rate) && rate >= 0;
  const wrap = element('span', '', 'crowd-readout');
  if (off || !valid) {
    wrap.textContent = off || t('暂无数据', 'No data');
    return wrap;
  }
  const level = rate < 15 ? 0 : rate < 30 ? 1 : rate < 50 ? 2 : 3;
  const label = [t('空闲', 'Quiet'), t('适中', 'Moderate'), t('较挤', 'Busy'), t('拥挤', 'Crowded')][level]!;
  const bar = element('i');
  bar.style.setProperty('--percent', Math.min(100, rate) + '%');
  wrap.dataset.level = String(level);
  wrap.append(bar, element('b', rate.toFixed(1) + '%'), element('span', label));
  return wrap;
}
export function openDining() {
  modal(t('闵行食堂拥挤度', 'Minhang dining'));
  const footer = element('div', '', 'tool-footer');
  const tabs = element('div', '', 'tool-tabs'),
    status = element('p'),
    list = element('div', '', 'halls');
  let hall: Hall | undefined, request: AbortController | undefined;
  status.setAttribute('role', 'status');
  const refresh = button(t('刷新', 'Refresh'), () => load());
  body.append(tabs, status, list);
  actions.append(footer);
  footer.append(element('small', t('交大校园生活 · 每分钟刷新', 'SJTU Campus Life · 1 min')), refresh);
  function pick() {
    tabs.replaceChildren();
    if (hall) {
      tabs.append(
        button(t('‹ 返回', '‹ Back'), () => {
          hall = undefined;
          load();
        }),
        element('strong', nameOf(hall)),
      );
    }
  }
  async function load(auto = false) {
    if (!dialog.open || document.hidden) return;
    request?.abort();
    const ctrl = (request = new AbortController());
    if (!auto) {
      pick();
      list.replaceChildren();
      status.textContent = t('正在查询…', 'Loading…');
    }
    refresh.disabled = true;
    try {
      const r = await fetch('/api/dining/' + (hall ? '?id=' + hall.id : ''), {
        credentials: 'omit',
        signal: ctrl.signal,
      });
      if (!r.ok) throw Error();
      const { result, checked } = await r.json();
      if (ctrl.signal.aborted) return;
      const clock = new Date(checked).toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Shanghai',
        hour: '2-digit',
        minute: '2-digit',
      });
      const nodes = [];
      if (!hall) {
        status.textContent =
          clock +
          t(
            ' 查询 · 非供餐时段可能显示上次数据，点击查看分区。',
            ' checked · Values may reflect the previous meal. Select a hall.',
          );
        for (const h of result as Hall[]) {
          const b = button(
            '',
            () => {
              hall = h;
              load();
            },
            'hall',
          );
          const name = element('span', nameOf(h));
          if (h.note) name.append(element('small', h.note));
          b.append(name, meter(h.rate, h.isOpen === 1 ? '' : t('暂停营业', 'Closed')), element('span', '›'));
          nodes.push(b);
        }
      } else {
        const d = result as Details;
        const serving = !!d.scheduleDesc && !/non[- ]?dining|非供餐|非就餐/i.test(d.scheduleDesc);
        status.textContent = [
          d.scheduleDesc,
          clock,
          t('分区采样时间以北京时间为准', 'Samples in Shanghai time'),
        ]
          .filter(Boolean)
          .join(' · ');
        for (const s of d.subs) {
          const row = element('div', '', 'hall zone'),
            label = element('span', s.name);
          const sample = s.latest;
          const age = sample ? checked - Date.parse(sample.time.replace(' ', 'T') + '+08:00') : NaN;
          const stale = !(age >= -60000 && age <= 300000);
          if (sample) label.append(element('small', sample.time.slice(5, 16)));
          const off =
            s.isOpen !== 1
              ? s.closeDesc || t('关闭', 'Closed')
              : !serving
                ? t('非供餐时段', 'Off hours')
                : stale && sample
                  ? t('数据过期', 'Outdated')
                  : '';
          row.append(label, meter(sample?.rate ?? null, off));
          nodes.push(row);
        }
      }
      list.replaceChildren(
        ...nodes,
        element(
          'small',
          t(
            '拥挤度参考分级 · 低于 15% 空闲，15% 起适中，30% 起较挤，50% 起拥挤。',
            'Guide · <15% quiet, 15% moderate, 30% busy, 50% crowded.',
          ),
        ),
      );
      if (!nodes.length) list.prepend(element('p', t('暂无分区数据', 'No entries available')));
    } catch {
      if (!ctrl.signal.aborted) {
        status.textContent = t(
          '暂时无法读取食堂数据，请稍后刷新。',
          'Dining data unavailable. Try refreshing later.',
        );
        list.replaceChildren();
      }
    } finally {
      if (!ctrl.signal.aborted) refresh.disabled = false;
    }
  }
  load();
  const timer = setInterval(() => load(true), 60000);
  const resume = () => {
    if (!document.hidden) load(true);
  };
  document.addEventListener('visibilitychange', resume);
  dialog.addEventListener(
    'close',
    () => {
      clearInterval(timer);
      request?.abort();
      document.removeEventListener('visibilitychange', resume);
    },
    { once: true },
  );
}
