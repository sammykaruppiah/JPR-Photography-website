/**
 * Enquiry builder → personalised WhatsApp message.
 *
 * The form is described in the HTML:
 *   <form data-wa="9198…" data-intro-ta="…" data-intro-en="…">
 *     <fieldset data-q="choice" data-ta="விழா" data-en="Event"> inputs with data-ta / data-en
 *     <fieldset data-q="days"   …> repeatable day rows (multi-day planning)
 *     <label    data-q="text"   …> input / textarea / select
 * The visitor picks the language of the message; every label carries both languages.
 * A draft is kept in this browser so nothing is lost if the page is closed.
 */
import { copyText, toast, tr } from './util';
import { shutter } from './audio';

type Lg = 'ta' | 'en';

export default function init(form: HTMLElement) {
  const f = form as HTMLFormElement;
  const key = 'jpr-form-' + (f.dataset.form || 'book');
  const preview = f.querySelector<HTMLElement>('[data-preview]')!;
  const sendBtn = f.querySelector<HTMLAnchorElement>('[data-send]')!;
  const errBox = f.querySelector<HTMLElement>('[data-error]');
  const daysWrap = f.querySelector<HTMLElement>('[data-days]');
  const dayTpl = f.querySelector<HTMLTemplateElement>('template[data-day]');
  const msgLang = (): Lg => (f.querySelector<HTMLInputElement>('input[name="msglang"]:checked')?.value === 'en' ? 'en' : 'ta');
  const L = (el: HTMLElement, lg: Lg) => el.dataset[lg] || el.dataset.ta || '';

  const fmtDate = (v: string, lg: Lg) => {
    if (!v) return '';
    const d = new Date(v + 'T00:00:00');
    try { return new Intl.DateTimeFormat(lg === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch { return v; }
  };

  function renumber() {
    daysWrap?.querySelectorAll<HTMLElement>('.day').forEach((d, i, all) => {
      d.querySelector('[data-day-n]')!.textContent = String(i + 1);
      d.querySelector<HTMLElement>('[data-day-remove]')!.hidden = all.length < 2;
    });
  }
  function addDay(values?: Record<string, string>) {
    if (!daysWrap || !dayTpl) return;
    const node = dayTpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    node.querySelector<HTMLInputElement>('input[type="date"]')!.min = today.toISOString().slice(0, 10);
    if (values) node.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-f]').forEach((i) => { i.value = values[i.dataset.f!] ?? ''; });
    daysWrap.appendChild(node);
    renumber();
  }

  function build(lg: Lg) {
    const lines: string[] = [f.dataset[lg === 'ta' ? 'introTa' : 'introEn'] || '', ''];
    f.querySelectorAll<HTMLElement>('[data-q]').forEach((q) => {
      const label = L(q, lg);
      if (q.dataset.q === 'choice') {
        const picked = Array.from(q.querySelectorAll<HTMLInputElement>('input:checked')).map((i) => L(i, lg));
        if (picked.length) lines.push(`*${label}:* ${picked.join(', ')}`);
      } else if (q.dataset.q === 'text') {
        const i = q.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select');
        if (!i || !i.value.trim()) return;
        let v = i.value.trim();
        if (i instanceof HTMLSelectElement) v = L(i.selectedOptions[0], lg) || v;
        if ((i as HTMLInputElement).type === 'date') v = fmtDate(v, lg);
        lines.push(`*${label}:* ${v}`);
      } else if (q.dataset.q === 'days') {
        const rows: string[] = [];
        q.querySelectorAll<HTMLElement>('.day').forEach((d, n) => {
          const g = (k: string) => d.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-f="${k}"]`);
          const occ = g('occasion') as HTMLSelectElement, time = g('time') as HTMLSelectElement;
          const parts = [
            occ?.value ? L(occ.selectedOptions[0], lg) : '', fmtDate(g('date')?.value || '', lg),
            time?.value ? L(time.selectedOptions[0], lg) : '', [g('venue')?.value.trim(), g('town')?.value.trim()].filter(Boolean).join(', '),
          ].filter(Boolean);
          if (parts.length) rows.push(`${n + 1}) ${parts.join(' — ')}`);
        });
        if (rows.length) lines.push(`*${label}:*`, ...rows);
      }
    });
    lines.push('', lg === 'ta' ? '— JPR இணையதளம் வழியாக அனுப்பப்பட்டது' : '— Sent from the JPR website');
    return lines.join('\n');
  }

  function save() {
    const data: Record<string, any> = { days: [] };
    f.querySelectorAll<HTMLInputElement>('input[name], textarea[name], select[name]').forEach((i) => {
      if (i.type === 'checkbox') (data[i.name] ||= []), i.checked && data[i.name].push(i.value);
      else if (i.type === 'radio') { if (i.checked) data[i.name] = i.value; }
      else data[i.name] = i.value;
    });
    daysWrap?.querySelectorAll<HTMLElement>('.day').forEach((d) => {
      const row: Record<string, string> = {};
      d.querySelectorAll<HTMLInputElement>('[data-f]').forEach((i) => (row[i.dataset.f!] = i.value));
      data.days.push(row);
    });
    try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
  }
  function restore() {
    let data: Record<string, any> | null = null;
    try { data = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
    const qs = new URLSearchParams(location.search);
    if (data) f.querySelectorAll<HTMLInputElement>('input[name], textarea[name], select[name]').forEach((i) => {
      const v = data![i.name];
      if (v === undefined || i.name === 'msglang') return;
      if (i.type === 'checkbox') i.checked = Array.isArray(v) && v.includes(i.value);
      else if (i.type === 'radio') i.checked = v === i.value;
      else i.value = v;
    });
    (data?.days?.length ? data.days : [undefined]).forEach((d: any) => addDay(d));
    // deep links:  /book/?event=wedding&add=drone
    qs.getAll('event').forEach((v) => { const i = f.querySelector<HTMLInputElement>(`input[name="event"][value="${CSS.escape(v)}"]`); if (i) i.checked = true; });
    qs.getAll('add').forEach((v) => { const i = f.querySelector<HTMLInputElement>(`input[type="checkbox"][value="${CSS.escape(v)}"]`); if (i) i.checked = true; });
  }

  function update() {
    const text = build(msgLang());
    preview.textContent = text;
    preview.lang = msgLang();
    sendBtn.href = `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(text)}`;
    save();
    // progress dots
    f.querySelectorAll<HTMLElement>('[data-stepdot]').forEach((dot) => {
      const sec = f.querySelector<HTMLElement>(`#${dot.dataset.stepdot}`);
      dot.classList.toggle('is-done', !!sec?.querySelector('input:checked, input[type="date"]:valid:not(:placeholder-shown)') ||
        Array.from(sec?.querySelectorAll<HTMLInputElement>('input[type="text"], input[type="tel"], input[type="date"]') || []).some((i) => i.value));
    });
  }

  function validate() {
    const missing: HTMLElement[] = [];
    f.querySelectorAll<HTMLElement>('[data-required]').forEach((q) => {
      const ok = q.dataset.q === 'choice' ? !!q.querySelector('input:checked') : !!q.querySelector<HTMLInputElement>('input, textarea')?.value.trim();
      q.classList.toggle('is-missing', !ok);
      if (!ok) missing.push(q);
    });
    if (errBox) errBox.hidden = missing.length === 0;
    if (missing.length) { missing[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); missing[0].querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true }); }
    return missing.length === 0;
  }

  restore();
  update();
  f.addEventListener('input', update);
  f.addEventListener('change', update);
  f.addEventListener('submit', (e) => e.preventDefault());
  f.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-day-add], [data-day-remove], [data-send], [data-copy-msg], [data-reset]');
    if (!t) return;
    if (t.matches('[data-day-add]')) { addDay(); update(); (daysWrap?.lastElementChild as HTMLElement)?.querySelector<HTMLElement>('select, input')?.focus(); }
    else if (t.matches('[data-day-remove]')) { t.closest('.day')?.remove(); renumber(); update(); }
    else if (t.matches('[data-send]')) { if (!validate()) e.preventDefault(); else shutter(); }
    else if (t.matches('[data-copy-msg]')) { if (validate()) copyText(build(msgLang())).then(() => toast(tr('செய்தி நகலெடுக்கப்பட்டது', 'Message copied'))); }
    else if (t.matches('[data-reset]')) { try { localStorage.removeItem(key); } catch {} f.reset(); daysWrap && (daysWrap.innerHTML = ''); addDay(); update(); }
  });
}
