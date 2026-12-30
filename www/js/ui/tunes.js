// Choosing the music: five little labels and a line about the one you've picked. Tap one to hear it.
import { music, styleList } from '../music/index.js';
import { sound } from '../audio.js';
import { ears } from '../ears.js';
import { haptics } from '../haptics.js';
import { save } from '../save.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export class StylePicker {
  // mode(): the difficulty the slider's on right now, so the preview matches it.
  constructor(mode) {
    this.mode = mode; this.row = el('div', { className: 'chips' }); this.row.setAttribute('role', 'radiogroup'); this.row.setAttribute('aria-label', 'Music style'); this.line = el('p'); this.el = el('div', { className: 'tunes' }, this.row, this.line);
    this.b = styleList().map(s => { const b = el('button', { type: 'button', className: 'chip', textContent: s.name, onclick: () => this.pick(s) }); b.dataset.id = s.id; b.setAttribute('role', 'radio'); b.append(el('i', {}, el('u'), el('u'), el('u'))); this.row.append(b); return b; }); this.show();
  }
  show(playing) { for (const b of this.b) { const on = b.dataset.id === music.style; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); b.classList.toggle('play', !!(on && playing)); } const s = styleList().find(s => s.id === music.style) || styleList()[0]; this.line.textContent = !music.on || !music.vol ? 'music’s off, so no preview' : music.busy ? 'another app’s playing. tap to take over' : s.line; clearTimeout(this.t); if (playing) this.t = setTimeout(() => this.show(), 13500); }
  pick(s) { const v = save.settings(); v.style = s.id; save.setSettings(v); ears.want(); haptics.tick(0.4); music.style = s.id; music.preview(s.id, this.mode()); this.show(music.live); }
  // The difficulty moved: same style, other track.
  again() { if (!music.live) return; music.preview(music.style, this.mode()); this.show(true); }
}

// A thick inky line with a knob on it. v: 0 to 1.
export class Volume {
  constructor(name, v, change, let_go, extra) {
    const i = this.i = el('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(v * 100) }); i.setAttribute('aria-label', name + ' volume'); const paint = () => i.style.setProperty('--v', i.value + '%'); paint(); i.oninput = () => { paint(); change(i.value / 100); }; i.onchange = () => let_go && let_go(i.value / 100); this.el = el('div', { className: 'vol' }, el('span', { textContent: name }), i); if (extra) this.el.append(extra); this.paint = paint;
  }
  set(v) { this.i.value = Math.round(v * 100); this.paint(); }
}
