/**
 * Testimonials with clear results, in the student's own words.
 *
 *   label - short bold result line. Uses ONLY what the quote itself says.
 *   quote - the full quote, word for word from the testimonials page.
 *   short - a word-for-word excerpt of the quote (for tight spots like /pricing).
 *
 * Order matters: the first three are the "top three" used on the homepage.
 */
export interface ResultTestimonial {
  name: string;
  label: string;
  quote: string;
  short: string;
}

export const resultTestimonials: ResultTestimonial[] = [
  {
    name: 'Hunter',
    label: 'Almost +200 rating points in about 18 months',
    quote:
      "I've been working with Dalton for about a year and a half now, and I've really seen my chess improve. He personalizes the lessons to what you need to work on and also does a great job going over games, looking for new ideas. I've seen my rating go up by almost 200 points since that time and I'm excited to keep working with him.",
    short:
      "I've been working with Dalton for about a year and a half now... I've seen my rating go up by almost 200 points since that time and I'm excited to keep working with him.",
  },
  {
    name: 'Ben',
    label: 'ECF 1911 to an all-time high above 1960',
    quote:
      "Perhaps this run of form will end soon but since I first contacted you I haven't lost a game and my ECF rating has increased from 1911 to an all-time high above 1960 (still to be updated). I think my FIDE should be knocking on 1900 too after this weekend too. I also got somewhat lucky in the opening but was able to beat my club's top player in under 20 moves...",
    short:
      "Since I first contacted you I haven't lost a game and my ECF rating has increased from 1911 to an all-time high above 1960.",
  },
  {
    name: 'Nate',
    label: 'OTB rating up by hundreds of points',
    quote:
      "Dalton hasn't just helped improve my OTB rating by hundreds of points. He's also given me a genuine love for the game that I'll carry with me for the rest of my life.",
    short:
      "Dalton hasn't just helped improve my OTB rating by hundreds of points. He's also given me a genuine love for the game that I'll carry with me for the rest of my life.",
  },
  {
    name: 'Brendan',
    label: 'New personal bests in blitz, rapid and classical',
    quote:
      "I've had a great experience working with Dalton. He has no problem putting together lessons based on a specific request, changing plans at the last minute, or covering a wide range of topics (from calculation, planning, or opening prep). While working with him, I have set new personal bests in blitz, rapid, and classical chess. I have noticed an increase in my ability to calculate deeper and recognize opponents' resources when calculating tactics. Highly recommended for adult improvers. Lastly, Dalton seems willing to work with your preferred style of learning and progress rather than imposing his own structure on you.",
    short:
      'While working with him, I have set new personal bests in blitz, rapid, and classical chess... Highly recommended for adult improvers.',
  },
  {
    name: 'Rick',
    label: 'From struggling to stay above 1000 rapid to setting new goals',
    quote:
      'I had loved chess as a child but never played or learned seriously. In 2021 I decided that I wanted to be a "competent" chess player but was struggling to keep above 1000 rapid on chess.com. I figured 1500 was competent but I am older and have a demanding career so I needed help. Dalton Perrine helped me understand and improve in ways I wouldn\'t have been able to on my own. I look forward to our lessons and never feel judged for not seeing something. I am beyond competent now but have set new goals with his help.',
    short:
      'I... was struggling to keep above 1000 rapid on chess.com... I am beyond competent now but have set new goals with his help.',
  },
  {
    name: 'Debbie',
    label: 'Confident enough to play OTB tournaments',
    quote:
      'Dalton is an excellent chess teacher, systematic and patient. I have made great progress with the help of his coaching. As an "adult improver," Dalton\'s interactive, personalized lessons have helped me gain an understanding of the game as well as the confidence to participate in OTB tournaments. I highly recommend Dalton for anyone who would like to improve in chess.',
    short:
      'As an "adult improver," Dalton\'s interactive, personalized lessons have helped me gain an understanding of the game as well as the confidence to participate in OTB tournaments.',
  },
];

export const topThree = resultTestimonials.slice(0, 3);

export function pick(names: string[]): ResultTestimonial[] {
  return names
    .map((n) => resultTestimonials.find((t) => t.name === n))
    .filter((t): t is ResultTestimonial => Boolean(t));
}
