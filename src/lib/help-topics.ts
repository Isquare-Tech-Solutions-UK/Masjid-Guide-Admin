/** Short answers for the help panel (Figma 11.02). Plain words, no jargon. */
export interface HelpFaq {
  question: string;
  answer: string;
  /** Words people might search for that aren't in the question. */
  keywords?: string;
}

export interface HelpVideo {
  title: string;
  minutes: number;
}

export const HELP_VIDEOS: HelpVideo[] = [
  { title: 'Upload a month of prayer times', minutes: 2 },
  { title: 'Post an event and remind members', minutes: 3 },
  { title: 'Start a donation campaign', minutes: 4 },
  { title: 'Pair a TV screen', minutes: 2 },
];

export const HELP_FAQS: HelpFaq[] = [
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
    question: 'How does the money reach our bank?',
    answer: 'Donations go to the masjid’s own account through the payment provider set up in My Masjid → Donations & bank. We never hold the money.',
    keywords: 'payout bank stripe',
  },
  {
    question: 'How do I add another admin?',
    answer: 'Open My account from the menu under your name and choose Invite an admin. They get an email to choose their own password.',
    keywords: 'user login invite committee',
  },
  {
    question: 'How do I put the timetable on a TV?',
    answer: 'Open the Masjid Connect app on the TV. It shows a 6-letter code; enter it in My Masjid → Application, Pages & Screens → Screens.',
    keywords: 'screen display pair code',
  },
  {
    question: 'Can I change what the website shows?',
    answer: 'Yes. In My Masjid → Application, Pages & Screens → Pages, change the look or switch sections on and off. Changes show straight away.',
    keywords: 'site theme sections',
  },
];

/** The FAQs that match a search, in order. Empty search shows them all. */
export function searchFaqs(query: string): HelpFaq[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return HELP_FAQS;
  return HELP_FAQS.filter((f) => {
    // Each search word must start a word ("tv" finds "TV", not "event").
    const text = ` ${f.question} ${f.answer} ${f.keywords ?? ''}`.toLowerCase().replace(/[^a-z0-9£]+/g, ' ');
    return words.every((w) => text.includes(` ${w.replace(/[^a-z0-9£]+/g, '')}`));
  });
}
