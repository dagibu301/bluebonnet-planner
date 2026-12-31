export interface LegalText {
  title: string;
  updated: string;
  intro: string;
  /** A text is a paragraph; a list of texts, bullet points. Addresses become links on their own. */
  sections: { title: string; body: (string | string[])[] }[];
}

export interface LegalTexts {
  privacy: LegalText;
  terms: LegalText;
  back: string;
  /** Name of the other language and of the other document. */
  otherLanguage: string;
}
