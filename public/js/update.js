// «Обновление»: вкладка (последний релиз GitHub — проверить / установить) и уведомление справа вверху, если релиз новее.
// Проверка — раз за заход (sessionStorage): уведомление не появляется заново на каждой перезагрузке страницы.
import { api, esc } from './api.js';
import { common } from './styles.js';

const upd = document.getElementById('upd'); // уведомление живёт вне вкладки: показывается на любой из них
const tab = () => document.querySelector('update-tab').shadowRoot; // вкладка одна
let ver = {}, rel = null; // установленная сборка и найденный релиз
// новизна: сборка из CI знает свой коммит (sha) → сравниваем с тегом релиза; docker-сборка без sha → по времени
const avail = () => (ver.sha ? !ver.sha.startsWith(rel.tag) : Date.parse(rel.published_at) / 1000 > (ver.built || 0));

customElements.define('update-tab', class extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${common}
      .box { max-width: 680px; background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px 18px; }
      h2 { margin: 0 0 10px; font-size: 18px; }
      p { margin: 0; }
      a { color: var(--accent); }
      .row { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0; }
      #st small { display: block; color: var(--dim); font-size: 12px; }
      .note { color: var(--dim); margin-top: 14px; }
    </style>
    <div class="box">
      <h2>Обновление</h2>
      <p>Репозиторий: <a href="https://github.com/BagmanovIlnar/acestream-proxy" target="_blank" rel="noopener">BagmanovIlnar/acestream-proxy</a></p>
      <div class="row"><button class="ghost" id="chk">Проверить обновления</button><button class="primary" id="go" hidden>Обновить</button></div>
      <p id="st"></p>
      <p class="note">«Обновить» скачивает последний релиз с GitHub и перезапускает сервис — идущие трансляции остановятся. Входа у сервиса нет, поэтому обновить может любой, кто открыл эту страницу.</p>
    </div>`;
    tab().querySelector('#chk').onclick = () => check(true);
    tab().querySelector('#go').onclick = apply;
  }
});

async function check(manual) {
  const st = tab().querySelector('#st'), go = tab().querySelector('#go');
  if (manual) st.textContent = 'Проверяю…';
  const [vr, cr] = await Promise.all([api('/api/version').catch(() => null), api('/api/update/check').catch((e) => e)]);
  ver = vr || {};
  if (cr instanceof Error) { st.textContent = 'Не удалось проверить: ' + cr.message; return; }
  rel = cr.release;
  if (!rel || !rel.tag) { st.textContent = 'В репозитории нет релизов'; return; }
  const built = ver.built ? new Date(ver.built * 1000).toLocaleString() : '?';
  if (!avail()) {
    st.textContent = `Актуальная версия${ver.sha ? ' (' + ver.sha.slice(0, 7) + ')' : ''} — сборка от ${built}`;
    go.hidden = true;
    upd.hidden = true;
    return;
  }
  const html = `Новая версия: <a href="${esc(rel.page)}" target="_blank" rel="noopener">${esc(rel.tag)}</a>${rel.name ? ' — ' + esc(rel.name) : ''}<small>${rel.published_at ? new Date(rel.published_at).toLocaleString() : ''} · установлена сборка от ${built}</small>`;
  st.innerHTML = html;
  go.hidden = false;
  upd.querySelector('.t').innerHTML = html;
  upd.hidden = false;
}

async function apply() {
  if (!rel || !confirm('Обновить сейчас? Сервис перезапустится на несколько секунд.')) return;
  const st = tab().querySelector('#st'), go = [tab().querySelector('#go'), document.getElementById('upd-go2')];
  for (const b of go) b.disabled = true;
  upd.hidden = false;
  upd.querySelector('.t').textContent = 'Обновление… сервис перезапустится';
  st.textContent = 'Скачиваю и устанавливаю…';
  const r = await api('/api/update/apply', { method: 'POST' }).catch((e) => e);
  if (r instanceof Error) {
    if (r.status === 409) { location.reload(); return; } // уже обновлено — например, из другой вкладки
    st.textContent = 'Не получилось: ' + r.message;
    upd.hidden = true;
    for (const b of go) b.disabled = false;
    return;
  }
  // ждём перезапуска: снова отвечает уже другая сборка → перезагрузить страницу
  const built = ver.built, tag = rel.tag, t0 = Date.now();
  const poll = async () => {
    const v = await api('/api/version').catch(() => null);
    if (v && (v.built !== built || (v.sha || '').startsWith(tag))) { location.reload(); return; }
    if (Date.now() - t0 > 240000) { st.textContent = 'Не дождался перезапуска — смотри docker logs service_acestream_proxy'; upd.hidden = true; return; }
    setTimeout(poll, 3000);
  };
  setTimeout(poll, 3000);
}

document.getElementById('upd-go2').onclick = apply;
document.getElementById('upd-x').onclick = () => (upd.hidden = true);
if (!sessionStorage.getItem('ace_upd')) { sessionStorage.setItem('ace_upd', '1'); check(false); } // раз за заход
