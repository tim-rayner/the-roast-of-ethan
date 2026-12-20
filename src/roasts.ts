export interface Roast {
  /** Stable id, used to fetch the recording from /api/voice?id=<id> */
  id: string;
  /** What appears in the speech bubble. */
  text: string;
  /**
   * What the voice actually says, with ElevenLabs v3 audio tags in square
   * brackets for delivery, such as [giggles] or [whispers]. Defaults to `text`.
   */
  say?: string;
}

/**
 * The roasts. Keep them affectionate: it's a Christmas present, not a grievance.
 * Add a line here and it's recorded automatically the first time it plays (see
 * api/voice.ts). If a recording can't be fetched, the browser reads the line out.
 */
export const roasts: readonly Roast[] = [
  // The Saab
  { id: "saab-retired", text: "Ethan, your Saab didn't break down. It retired. Spectacularly. In flames.",
    say: "[mischievously] Ethan, your Saab didn't break down. It retired. [gasps] Spectacularly. [cackles] In FLAMES!" },
  { id: "saab-swedish", text: "They say Swedish engineering is built to last. Ethan's Saab clearly never got the memo.",
    say: "[in a silly cartoon voice] They say Swedish engineering is built to last. [snorts] Ethan's Saab clearly never got the memo!" },
  { id: "saab-witnesses", text: "Ethan's Saab went out the way it lived: loudly, expensively, and in front of witnesses.",
    say: "[excitedly] Ethan's Saab went out the way it lived: loudly, expensively... [giggles] and in front of WITNESSES!" },

  // Manchester United
  { id: "united-season", text: "Manchester United, bottom of the table. Honestly, Ethan, even your Saab had a better season.",
    say: "[dramatic gasp] Manchester United, bottom of the table! [laughs] Honestly, Ethan, even your Saab had a better season." },
  { id: "united-thin", text: "Ethan supports United through thick and thin. Mostly thin. Very, very thin.",
    say: "[sarcastically] Ethan supports United through thick and thin. [pause] Mostly thin. [wheezing laugh] Very, very thin." },
  { id: "united-upside-down", text: "Ethan reads the league table upside down now. It's less upsetting that way.",
    say: "[whispers] Ethan reads the league table upside down now. [giggles] It's less upsetting that way." },

  // Riverside car park, Norwich
  { id: "norwich-wall", text: "Riverside car park in Norwich. Wide spaces, clear markings, and somehow Ethan still found the wall.",
    say: "[in a silly cartoon voice] Riverside car park in Norwich! Wide spaces, clear markings... [gasps] and somehow Ethan STILL found the wall!" },
  { id: "norwich-autograph", text: "Ethan doesn't just park in Norwich. He leaves his autograph down the side of the car.",
    say: "[mischievously] Ethan doesn't just park in Norwich. [chuckles] He leaves his autograph down the side of the car!" },

  // The legendary bladder
  { id: "wee-camel", text: "I'm a camel. I can go days without a drink. Ethan can go hours without a wee. Honestly, I feel threatened.",
    say: "[proudly] I'm a camel. I can go days without a drink. [suspiciously] Ethan can go hours without a wee. [gasps] Honestly, I feel threatened!" },
  { id: "wee-wonder", text: "Ethan's bladder is the eighth wonder of the world. Scientists want to study it. So do I.",
    say: "[in awe] Ethan's bladder is the eighth wonder of the world. Scientists want to study it. [giggles] So do I!" },
  { id: "wee-road-trip", text: "A road trip with Ethan needs no toilet stops. He's basically a camel in a coat.",
    say: "[excitedly] A road trip with Ethan needs no toilet stops! [snorts] He's basically a camel in a coat!" },

  // The car key
  { id: "key-gave-up", text: "Ethan's car key battery died. To be fair, it had seen what happened to the Saab and simply gave up.",
    say: "[sighs dramatically] Ethan's car key battery died. [mischievously] To be fair, it had seen what happened to the Saab and simply gave up." },
  { id: "key-fob", text: "Even Ethan's key fob didn't want to be seen with his driving any more.",
    say: "[giggles] Even Ethan's key fob didn't want to be seen with his driving any more!" },

  // Tom's toilet
  { id: "tom-hazmat", text: "Every time Ethan visits Tom's house, Tom has to ring the council for a hazmat team.",
    say: "[panicked] Every time Ethan visits Tom's house, Tom has to ring the council for a HAZMAT team! [cackles]" },
  { id: "tom-decommission", text: "Ethan doesn't use Tom's toilet. He decommissions it.",
    say: "[seriously] Ethan doesn't use Tom's toilet. [pause] [whispers] He decommissions it. [wheezing laugh]" },
  { id: "tom-sign", text: "Tom's put a sign on the bathroom door. It says: Ethan was here. Do not enter for forty-eight hours.",
    say: "[in a silly cartoon voice] Tom's put a sign on the bathroom door. It says: Ethan was here! [gasps] Do not enter for forty-eight hours!" },
  { id: "tom-departments", text: "Ethan barely needs a wee, but at Tom's house he more than makes up for it in other departments.",
    say: "[mischievously] Ethan barely needs a wee... [giggles] but at Tom's house he more than makes up for it in other departments!" },

  // The Mikel Arteta lookalike
  { id: "arteta-wins", text: "Ethan looks exactly like Mikel Arteta. The only difference is that Arteta's team actually wins.",
    say: "[squinting suspiciously] Ethan looks exactly like Mikel Arteta. [laughs] The only difference is that Arteta's team actually wins!" },
  { id: "arteta-trolling", text: "A United fan who's the spitting image of Mikel Arteta, the Arsenal manager. Ethan, mate, the universe is trolling you.",
    say: "[gasps] A United fan who's the spitting image of Mikel Arteta, the Arsenal manager! [cackles] Ethan, mate, the universe is trolling you!" },
  { id: "arteta-selfies", text: "Arsenal fans keep stopping Ethan for selfies. Get it? Because he looks exactly like Mikel Arteta!",
    say: "[excitedly] Arsenal fans keep stopping Ethan for selfies! [pause] Get it? [cackles] Because he looks exactly like Mikel Arteta!" },

  // The grand finale
  { id: "finale", text: "A burnt-out Saab, a scraped car, a dead key, United at the bottom and Mikel Arteta's face. Ethan, what a year. Merry Christmas, mate.",
    say: "[taking a deep breath] A burnt-out Saab, a scraped car, a dead key, United at the bottom and Mikel Arteta's face. [laughs] Ethan, what a year! [warmly] Merry Christmas, mate!" },
];

/** Hands out roasts in a shuffled order, with no repeats until every one has been used. */
export class RoastBag {
  private bag: Roast[] = [];
  private last: Roast | undefined;
  private readonly source: readonly Roast[];

  constructor(source: readonly Roast[]) {
    this.source = source;
  }

  next(): Roast {
    if (this.bag.length === 0) {
      this.bag = shuffle([...this.source]);
    }
    // Take the next shuffled roast whose topic differs from the one just
    // heard, so two Saab (or two toilet) jokes don't land back to back.
    let pick = this.bag.length - 1;
    for (let i = pick; i >= 0; i--) {
      if (!this.last || topic(this.bag[i]) !== topic(this.last)) {
        pick = i;
        break;
      }
    }
    this.last = this.bag.splice(pick, 1)[0];
    return this.last;
  }
}

/** The topic is the first part of the id: "saab-retired" is a Saab joke. */
function topic(roast: Roast): string {
  return roast.id.split("-")[0];
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
