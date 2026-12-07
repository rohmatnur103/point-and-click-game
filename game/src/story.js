// The story of The Last Lamp: every dialogue line, in one place, so the
// puzzle's chain is easy to read and the cat can remember what Mara did.

export const LINES = {
  intro: {
    speaker: 'Mara',
    text: 'The storm is coming, and the lamp must burn tonight. Oil the lantern, unlock the door, light the lamp.',
  },
  mapFirst: {
    speaker: 'Mara',
    text: 'The chart says the storm hits at midnight. The lamp room is up the lighthouse stairs, behind the oak door.',
  },
  mapAgain: {
    speaker: 'Milo the cat',
    text: 'Milo paws the chart and meows. He remembers: the lantern first, the door second.',
  },
  lanternDry: {
    speaker: 'Mara',
    text: 'The lantern is dry as bone. Select the oil can from my satchel first.',
  },
  lanternOiled: {
    speaker: 'Mara',
    text: 'Oil glugs into the lantern. The wick drinks it in. Now the oak door — the lamp room is up there.',
  },
  lanternReady: {
    speaker: 'Mara',
    text: 'The wick is ready, but the lamp room is locked behind the oak door.',
  },
  doorLocked: {
    speaker: 'Mara',
    text: 'Locked fast. The brass key should fit — select it from my satchel first.',
  },
  doorUnlocked: {
    speaker: 'Mara',
    text: 'The key turns with a click! The stairs to the lamp room are open. Light the lantern now.',
  },
  doorOpen: {
    speaker: 'Mara',
    text: 'The door stands open. Up the stairs, to the lamp!',
  },
  lampLit: {
    speaker: 'Mara',
    text: 'The light sweeps the sea! Ships will see the rocks tonight. Mara did it — with a little help from Milo.',
  },
  wrongTool: {
    speaker: 'Milo the cat',
    text: 'Milo tilts his head. That is not the right tool for this.',
  },
};

export const TITLE = 'THE LAST LAMP';
export const SUBTITLE = 'a lighthouse keeper\u2019s tale';
export const WIN_TITLE = 'THE LIGHT IS LIT!';
