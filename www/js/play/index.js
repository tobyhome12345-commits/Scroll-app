// Which kind of encounter is this?
import { Hold, Tag } from './hold.js';
import { Rewind } from './rewind.js';
import { Behind, Cups } from './behind.js';
import { Comment } from './comment.js';
import { Compare } from './compare.js';
import { Chase } from './chase.js';
import { Freeze, Creep } from './freeze.js';
import { Message, Twins } from './message.js';
import { Steer } from './steer.js';
import { Mirror, Shake, Gulls } from './sets.js';

const KINDS = { hold: Hold, rewind: Rewind, behind: Behind, comment: Comment, compare: Compare, chase: Chase, freeze: Freeze, message: Message, steer: Steer, mirror: Mirror, shake: Shake, gulls: Gulls };
const TWISTS = { date: Tag, cups: Cups, creep: Creep, twins: Twins };
export const makePlay = (game, entry, enc, card) => { const K = TWISTS[enc.twist] || KINDS[enc.type]; return K ? new K(game, entry, enc, card) : null; };
