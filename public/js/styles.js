// Общие стили компонентов (кнопки/поля/значки — как в hls_dl). CSS-переменные из css/shell.css
// наследуются сквозь shadow DOM, тема остаётся в одном месте.
export const common = `
  :host { display: block; }
  :host([hidden]) { display: none; } // перебивает :host{display:block} — иначе атрибут hidden не скрывает вкладки
  * { box-sizing: border-box; }
  input[type=text], select {
    background: var(--panel2); border: 1px solid #444; color: var(--text);
    border-radius: 6px; padding: 8px 10px; font: inherit; outline: none; min-width: 0;
  }
  input[type=text]::placeholder { color: #666; }
  input[type=text]:focus, select:focus { outline: 1px solid var(--accent); }
  button.primary, button.ghost { font: inherit; cursor: pointer; border-radius: 6px; }
  button.primary { appearance: none; border: 0; color: #fff; background: var(--accent); padding: 8px 16px; }
  button.primary:hover { background: var(--accent2); }
  button.ghost { appearance: none; color: #ccc; background: transparent; border: 1px solid #666; padding: 4px 12px; }
  button.ghost:hover { color: #fff; border-color: #999; }
  button.ghost.danger:hover { color: var(--bad); border-color: var(--bad); }
  .toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; align-items: center; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--dim); flex: none; }
  .dot.on { background: var(--ok); }
  .dot.off { background: var(--bad); }
  .codec { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11.5px; background: var(--panel2); border: 1px solid var(--border); border-radius: 6px; padding: 1px 7px; color: var(--dim); }
  .badge { font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 999px; border: 1px solid var(--border); }
  .badge.hls { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 45%, transparent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
  .badge.ts { color: var(--warn); border-color: color-mix(in srgb, var(--warn) 45%, transparent); background: color-mix(in srgb, var(--warn) 12%, transparent); }
  .badge.browser { color: #cfc9ff; border-color: #3d3866; background: #211f33; }
  .empty {
    color: #666; text-align: center; padding: 40px 20px; margin-top: 8px;
    border: 1px dashed var(--border); border-radius: var(--radius);
  }
`;
