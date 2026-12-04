// 04 Neither of Us Sleeps. Black.
import type { SlideDef } from '../engine/reel';
import { caption, duo, headline, poster, stamped, stat, bands } from './common';

export const s04: SlideDef = {
  id: '04', title: 'Neither of Us Sleeps', duration: 5, bg: 'black',
  build(ctx) {
    const { chatgpt: g, claude: c } = ctx.data.platforms;
    const w = ctx.round?.winner;
    const art = bands(ctx, { seed: 4, kinds: ['disc', 'dots', 'ring'] });
    return poster(ctx, {
      top: art.top,
      bottom: art.bottom,
      content: [
        headline(['Neither of us sleeps']),
        duo(stamped(w, 'chatgpt', stat('chatgpt', g, g.late_night_percent, 'after dark', { suffix: '%', sep: ' ' })), stamped(w, 'claude', stat('claude', c, c.late_night_percent, 'after dark', { suffix: '%', sep: ' ' })), 'row', 84),
        caption('Circadian rhythm has left the chat.'),
      ],
    });
  },
};
