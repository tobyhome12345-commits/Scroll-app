// The title screen: your room, late, one app open.
import { Scene } from './scene.js';
import { sound } from '../audio.js';
import { haptics } from '../haptics.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export class Title {
  constructor(root) { this.root = root; }
  get open() { return this.root.classList.contains('on'); }
  // list: [[label, fn, class], …]  after: the small pair at the bottom
  show(art, list, pair) {
    const R = this.root; R.innerHTML = ''; R.classList.remove('go'); R.classList.add('on'); const z = el('div', { className: 'zoom' }); R.append(z); this.scene = new Scene(z, art); this.scene.v = { wake: 0 }; this.t = 0;
    const L = el('div', { className: 'logo' }); L.innerHTML = "<span>DON'T</span><br><span class=\"s\">SCROLL</span>"; R.append(L);
    const b = ([t, fn, cls]) => el('button', { textContent: t, className: cls || '', onclick: () => { if (this.busy) return; sound.unlock(); sound.tap(); haptics.tick(0.4); fn(); } }), M = el('div', { className: 'menu' }, ...list.map(b)); if (pair) M.append(el('div', { className: 'pair' }, ...pair.map(b))); R.append(M);
  }
  // Fall into the phone.
  dive(then) { this.busy = true; this.root.classList.add('go'); sound.dive(); setTimeout(() => { then(); setTimeout(() => { this.hide(); }, 60); }, 720); }
  hide() { this.busy = false; if (this.scene) this.scene.end(); this.scene = null; this.root.classList.remove('on', 'go'); this.root.innerHTML = ''; }
  frame(dt) { if (!this.scene) return; this.t += dt; const S = Math.sin(this.t * 0.5); this.scene.v.wake = Math.max(0, S * 1.6 - 1); if (!this.busy) this.scene.frame(dt); }
}
