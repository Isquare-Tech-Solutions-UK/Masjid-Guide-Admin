/** Short answers for the help panel (Figma 11.02). Plain words, no jargon. */
export interface HelpFaq {
  question: string;
  answer: string;
  /** Words people might search for that aren't in the question. */
  keywords?: string;
}

export interface HelpVideo {
  title: string;
  /** Running time, e.g. "1:40". */
  length: string;
  /**
   * The video: a YouTube link or a direct .mp4 address. It plays in a pop-up
   * over the dashboard. Null until the video is recorded: the row then says
   * "Coming soon" instead of opening nothing.
   */
  url: string | null;
}

/** "Watch how": 1–2 minutes each (Figma 11.02). */
export const HELP_VIDEOS: HelpVideo[] = [
  { title: 'Change prayer times', length: '1:40', url: null },
  { title: 'Send an announcement', length: '1:15', url: null },
  { title: 'Start a donation campaign', length: '2:05', url: null },
  { title: 'Add an event', length: '1:30', url: null },
];

/** The embeddable address for a YouTube link, or null when it isn't one. */
export function youTubeEmbed(url: string): string | null {
  const match = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}?autoplay=1&rel=0` : null;
}

/** The first ones show under "Common questions"; the rest are found by search. */
export const HELP_FAQS: HelpFaq[] = [
  {
    question: 'How do I change today’s Jama’ah time?',
    answer: 'Go to Prayer Times, press Update times, change today’s Jama’ah time and press Save. People see it within a minute.',
    keywords: 'jamaah jamat salah prayer edit today',
  },
  {
    question: 'Why hasn’t my announcement arrived?',
    answer: 'Phones only show it if people allowed notifications for the app. Check it was sent to the app (not only the website or TV), and give it a few minutes. Scheduled ones go out at the time you chose.',
    keywords: 'notification push alert not received',
  },
  {
    question: 'When does donation money reach our bank?',
    answer: 'Usually 2 to 7 working days after the gift, depending on your payment provider. It goes straight to the masjid’s own account; we never hold the money.',
    keywords: 'payout bank stripe transfer',
  },
  {
    question: 'How do I upload prayer times for the month?',
    answer: 'Go to Prayer Times and choose Import. Download the template, fill in each day, and upload it. You’ll see what changes before anything is saved.',
    keywords: 'timetable csv salah jamaah',
  },
  {
    question: 'When do members get a reminder about an event?',
    answer: 'About 12 hours before it starts, if the event is shown in the app. Events only on the website or TV aren’t pushed.',
    keywords: 'notification push alert',
  },
  {
    question: 'Why didn’t a donation go through?',
    answer: 'The donor’s bank declined it. Nothing was taken, and they can try again. You’ll see it in Notifications.',
    keywords: 'payment failed card declined stripe',
  },
  {
    question: 'How do I add another admin?',
    answer: 'Open My account from the menu under your name and choose Invite an admin. They get an email to choose their own password.',
    keywords: 'user login invite committee',
  },
  {
    question: 'How do I put the timetable on a TV?',
    answer: 'Open the MG Screens app on the TV. It shows a 6-letter code; enter it in My Masjid → Application, Pages & Screens → Screens.',
    keywords: 'screen display pair code',
  },
  {
    question: 'Can I change what the website shows?',
    answer: 'Yes. In My Masjid → Application, Pages & Screens → Pages, change the look or switch sections on and off. Changes show straight away.',
    keywords: 'site theme sections',
  },
];

/** How many show under "Common questions" before searching. */
export const COMMON_FAQ_COUNT = 3;

/** The FAQs that match a search, in order. Empty search shows the common ones. */
export function searchFaqs(query: string): HelpFaq[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return HELP_FAQS.slice(0, COMMON_FAQ_COUNT);
  return HELP_FAQS.filter((f) => {
    // Each search word must start a word ("tv" finds "TV", not "event").
    const text = ` ${f.question} ${f.answer} ${f.keywords ?? ''}`.toLowerCase().replace(/[^a-z0-9£]+/g, ' ');
    return words.every((w) => text.includes(` ${w.replace(/[^a-z0-9£]+/g, '')}`));
  });
}
