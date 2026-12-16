import { BASE } from './api.js';
import { common } from './styles.js';

customElements.define('app-header', class extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' }).innerHTML = `<style>${common}
      .info { display: grid; gap: 6px; padding: 12px 12px 4px; border-top: 1px solid var(--border); font-size: 12px; color: var(--dim); }
      .info b { color: var(--text); font-weight: 500; }
      .row { display: flex; align-items: center; gap: 6px; }
      a { color: var(--accent); text-decoration: none; }
      a:hover { text-decoration: underline; }
    </style>
    <div class="info">
      <div class="row"><span class="dot" id="engine"></span>движок <b id="status">…</b></div>
      <div class="row">версия <b id="ver">—</b></div>
      <div class="row">трансляции <b id="streams">0</b></div>
      <div class="row">зрители <b id="clients">0</b></div>
      <a href="${BASE}/api/playlist.m3u" target="_blank" rel="noopener" title="Плейлист m3u">плейлист m3u ⤴</a>
    </div>`;
    this.$ = s => this.shadowRoot.querySelector(s);
    window.addEventListener('health', e => this.render(e.detail));
  }
  render(h) {
    const $ = this.$;
    if (!h) { $('#engine').className = 'dot off'; $('#status').textContent = 'нет связи'; return; }
    $('#engine').className = 'dot ' + (h.engine ? 'on' : 'off');
    $('#status').textContent = h.engine ? 'ok' : 'down';
    $('#ver').textContent = h.version;
    $('#streams').textContent = h.active_streams;
    $('#clients').textContent = h.clients;
  }
});
