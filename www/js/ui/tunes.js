// Choosing the music: a shelf of hand-made record sleeves, and a line about the
// one you've picked. Tap one to hear it.
import { music, styleList } from '../music/index.js';
import { ears } from '../ears.js';
import { haptics } from '../haptics.js';
import { sound } from '../audio.js';
import { save } from '../save.js';
import { el } from './toy.js';
import { Sleeve } from './toybox.js';

export class StylePicker {
  // mode(): the difficulty the slider's on right now, so the preview matches it.
  constructor(mode, calm = false) {
    this.mode = mode; this.row = el('div', { className: 'shelf0' }); this.row.setAttribute('role', 'radiogroup'); this.row.setAttribute('aria-label', 'Music style'); this.line = el('p'); this.el = el('div', { className: 'tunes' }, this.row, this.line);
    this.b = styleList().map(s => { const b = new Sleeve(s.id, s.name, () => this.pick(s)); b.calm = calm; this.row.append(b.box); b.start(); return b; }); this.show();
  }
  calm(on) { for (const b of this.b) { b.calm = on; b.drawn = false; } }
  show(playing) { for (const b of this.b) { b.on = b.id === music.style; b.box.setAttribute('aria-checked', b.on); b.live = !!(b.on && playing); } const s = styleList().find(s => s.id === music.style) || styleList()[0]; this.line.textContent = !music.on || !music.vol ? 'music’s off, so no preview' : music.busy ? 'another app’s playing. tap to take over' : s.name + ': ' + s.line; clearTimeout(this.t); if (playing) this.t = setTimeout(() => this.show(), 13500); }
  pick(s) { const v = save.settings(); v.style = s.id; save.setSettings(v); ears.want(); haptics.tick(0.4); if (!music.on || !music.vol) sound.slide(true); music.style = s.id; music.preview(s.id, this.mode()); this.show(music.live); }
  // The difficulty moved: same style, other track.
  again() { if (!music.live) return; music.preview(music.style, this.mode()); this.show(true); }
}
