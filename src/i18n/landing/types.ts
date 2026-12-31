export interface LandingTexts {
  /** For the browser tab and search results. */
  metaTitle: string;
  metaDescription: string;
  title: string;
  subtitle: string;
  start: string;
  nav: { styles: string; questions: string; otherLanguage: string };
  haveCopy: string;
  inside: {
    title: string;
    text: string;
    calendar: { title: string; text: string; alt: string };
    habits: { title: string; text: string; alt: string };
    more: { title: string; text: string }[];
  };
  styles: { title: string; text: string };
  questions: { title: string; items: { question: string; answer: string }[] };
  ready: { title: string; action: string };
}
