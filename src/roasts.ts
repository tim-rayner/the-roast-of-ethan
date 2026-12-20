export interface Roast {
  /** Stable id, used to fetch the recording from /api/voice?id=<id> */
  id: string;
  text: string;
}

/**
 * The roasts. Keep them affectionate: it's a Christmas present, not a grievance.
 * Add a line here and it's recorded automatically the first time it plays (see
 * api/voice.ts). If a recording can't be fetched, the browser reads the line out.
 */
export const roasts: readonly Roast[] = [
  // The Saab
  { id: "saab-retired", text: "Ethan, your Saab didn't break down. It retired. Spectacularly. In flames." },
  { id: "saab-swedish", text: "They say Swedish engineering is built to last. Ethan's Saab clearly never got the memo." },
  { id: "saab-witnesses", text: "Ethan's Saab went out the way it lived: loudly, expensively, and in front of witnesses." },

  // Manchester United
  { id: "united-season", text: "Manchester United, bottom of the table. Honestly, Ethan, even your Saab had a better season." },
  { id: "united-thin", text: "Ethan supports United through thick and thin. Mostly thin. Very, very thin." },
  { id: "united-upside-down", text: "Ethan reads the league table upside down now. It's less upsetting that way." },

  // Riverside car park, Norwich
  { id: "norwich-wall", text: "Riverside car park in Norwich. Wide spaces, clear markings, and somehow Ethan still found the wall." },
  { id: "norwich-autograph", text: "Ethan doesn't park in Norwich. He leaves his autograph down the side of the car." },

  // The legendary bladder
  { id: "wee-camel", text: "I'm a camel. I can go days without a drink. Ethan can go days without a wee. Honestly, I feel threatened." },
  { id: "wee-wonder", text: "Ethan's bladder is the eighth wonder of the world. Scientists want to study it. So do I." },
  { id: "wee-road-trip", text: "A road trip with Ethan needs no toilet stops. He's basically a camel in a coat." },

  // The car key
  { id: "key-gave-up", text: "Ethan's car key battery died. To be fair, it had seen what happened to the Saab and simply gave up." },
  { id: "key-fob", text: "Even Ethan's key fob didn't want to be seen with his driving any more." },

  // Tom's toilet
  { id: "tom-hazmat", text: "Every time Ethan visits Tom's house, Tom has to ring the council for a hazmat team." },
  { id: "tom-decommission", text: "Ethan doesn't use Tom's toilet. He decommissions it." },
  { id: "tom-sign", text: "Tom's put a sign on the bathroom door. It says: Ethan was here. Do not enter for forty-eight hours." },
  { id: "tom-departments", text: "Ethan barely needs a wee, but at Tom's house he more than makes up for it in other departments." },

  // The Mikel Arteta lookalike
  { id: "arteta-wins", text: "Ethan looks exactly like Mikel Arteta. The only difference is that Arteta's team actually wins." },
  { id: "arteta-trolling", text: "A United fan who's the spitting image of the Arsenal manager. Ethan, mate, the universe is trolling you." },
  { id: "arteta-selfies", text: "Arsenal fans keep stopping Ethan for selfies. He's never been more miserable, or more photographed." },

  // The grand finale
  { id: "finale", text: "A burnt-out Saab, a scraped car, a dead key, United at the bottom and Mikel Arteta's face. Ethan, what a year. Merry Christmas, mate." },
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
      // Don't let the last roast of one round open the next one.
      if (this.bag.length > 1 && this.bag[this.bag.length - 1] === this.last) {
        this.bag.unshift(this.bag.pop()!);
      }
    }
    this.last = this.bag.pop()!;
    return this.last;
  }
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
