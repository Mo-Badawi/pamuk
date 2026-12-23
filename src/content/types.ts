/**
 * Content model for the Sarman app.
 *
 * All educational content lives in /src/content as typed data. UI components
 * never contain lesson text. Turkish is always the target language; the
 * learner's interface language only changes explanations and glosses.
 */

export type Locale = "en" | "ar" | "tr";
export const LOCALES: Locale[] = ["en", "ar", "tr"];

/** A text available in every interface language. */
export type L10n = Record<Locale, string>;

/** Meaning of a Turkish item for non-Turkish speakers. */
export interface Gloss {
  en: string;
  ar: string;
}

export type SceneId =
  | "istanbul" | "cappadocia" | "ankara" | "izmir" | "bursa" | "village" | "coast" | "eskisehir"
  | "trabzon" | "rize" | "amasra" | "sinop"
  | "gaziantep" | "hatay" | "urfa" | "mersin"
  | "konya" | "mardin" | "edirne" | "canakkale"
  | "topkapi" | "aksehir" | "kars" | "galata";

export type CEFR = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type NativeLanguage = "ar" | "en" | "other";

export type Skill = "vocabulary" | "grammar" | "listening" | "reading" | "writing" | "speaking";

/** Grammar tags let us map mistakes back to grammar topics for revision. */
export type GrammarTag =
  | "alphabet"
  | "pronunciation"
  | "vowel-harmony"
  | "greetings"
  | "pronouns"
  | "to-be"
  | "numbers"
  | "nationality"
  | "questions"
  | "question-particle"
  | "word-order"
  | "var-yok"
  | "plural"
  | "locative"
  | "present-continuous"
  | "negation"
  // A2
  | "possessive"
  | "genitive"
  | "time"
  | "aorist"
  | "accusative"
  | "want"
  | "comparison"
  | "dative"
  | "ablative"
  | "imperative"
  | "position"
  | "future"
  | "past"
  | "ability"
  | "past-to-be"
  // B1
  | "reported-past"
  | "past-continuous"
  | "evidential"
  | "necessity"
  | "conditional"
  | "wish"
  | "reason-purpose"
  | "relative-an"
  | "relative-dik"
  | "noun-clause"
  | "reported-speech"
  | "converbs"
  // B2
  | "passive"
  | "causative"
  | "formal-register"
  | "concession"
  | "cause-effect"
  | "connectors"
  | "unreal-conditional"
  | "pluperfect"
  | "inference"
  | "derivation"
  | "reflexive-reciprocal"
  | "time-clauses"
  // C1
  | "idioms"
  | "proverbs"
  | "ki"
  | "academic"
  | "describing-data"
  | "nominalization"
  | "business"
  | "emphasis"
  | "modality"
  | "literary-narrative"
  | "register"
  | "essay"
  // C2
  | "ottoman-loans"
  | "false-friends"
  | "legal-language"
  | "humour"
  | "colloquial"
  | "pragmatics"
  | "dialects"
  | "advanced-morphology"
  | "media-rhetoric"
  | "poetry"
  | "stylistics"
  | "capstone";

export type TopicId =
  | "alphabet"
  | "greetings"
  | "people"
  | "numbers"
  | "countries"
  | "questions"
  | "food"
  | "places"
  | "objects"
  | "verbs"
  | "time"
  | "adjectives"
  | "family"
  | "home"
  | "travel"
  | "shopping"
  | "colors"
  | "leisure"
  | "feelings"
  | "stories"
  | "society"
  | "work"
  | "health"
  | "nature"
  | "media"
  | "science"
  | "academic"
  | "business"
  | "idioms"
  | "arts"
  | "heritage";

export interface VocabItem {
  id: string;
  tr: string;
  gloss: Gloss;
  /** Illustration — an emoji glyph rendered on a styled tile. */
  emoji: string;
  topic: TopicId;
  level: CEFR;
  pos: "noun" | "verb" | "adj" | "pron" | "phrase" | "num" | "adv" | "q";
  example?: { tr: string; gloss: Gloss };
  related?: string[];
  /** Optional usage / register note (e.g. formal vs informal). */
  note?: L10n;
}

/* ───────────────────────── Exercises ───────────────────────── */

/** An option shown to the learner. */
export type Opt =
  | { tr: string; emoji?: string } // Turkish text (always rendered LTR, lang=tr)
  | { gloss: Gloss; emoji?: string } // meaning in the learner's language
  | { text: L10n } // interface-language text
  | { emoji: string; label?: Gloss }; // picture

interface ExBase {
  id: string;
  skill: Skill;
  tag?: GrammarTag;
  /** Vocab ids practised by this exercise (feeds spaced repetition). */
  vocab?: string[];
  /** Why the correct answer is correct: shown after every attempt. */
  explain: L10n;
}

export interface ChoiceEx extends ExBase {
  kind: "choice";
  prompt: L10n;
  stimulus?: { tr?: string; gloss?: Gloss; emoji?: string; audio?: boolean };
  passage?: { tr: string; gloss: Gloss };
  options: Opt[];
  answer: number;
}

export interface ListenEx extends ExBase {
  kind: "listen";
  prompt: L10n;
  /** Turkish text that is spoken but not displayed until answered. */
  audio: string;
  options: Opt[];
  answer: number;
}

export interface MatchEx extends ExBase {
  kind: "match";
  prompt: L10n;
  pairs: { left: Opt; right: Opt }[];
}

export interface FillEx extends ExBase {
  kind: "fill";
  prompt: L10n;
  /** Turkish sentence with a single "___" gap. */
  sentence: string;
  gloss: Gloss;
  options: string[];
  answer: number;
}

export interface ArrangeEx extends ExBase {
  kind: "arrange";
  prompt: L10n;
  gloss: Gloss;
  /** Correct order. */
  words: string[];
  distractors?: string[];
  /** Other acceptable orders. */
  alternatives?: string[][];
}

export interface TranslateEx extends ExBase {
  kind: "translate";
  prompt: L10n;
  source: Gloss;
  /** Acceptable Turkish answers (punctuation & case are ignored). */
  accept: string[];
  hint?: L10n;
}

export interface TypeEx extends ExBase {
  kind: "type";
  prompt: L10n;
  emoji?: string;
  gloss?: Gloss;
  /** Speak the answer as the cue (dictation). */
  dictation?: boolean;
  accept: string[];
}

export interface SuffixEx extends ExBase {
  kind: "suffix";
  prompt: L10n;
  root: string;
  rootGloss: Gloss;
  target: Gloss;
  slots: { options: string[]; answer: string; role: L10n }[];
}

export interface DialogueEx extends ExBase {
  kind: "dialogue";
  prompt: L10n;
  lines: { speaker: string; tr: string; gloss: Gloss }[];
  /** Index of the line the learner must supply. */
  gap: number;
  options: string[];
  answer: number;
}

export interface SpeakEx extends ExBase {
  kind: "speak";
  prompt: L10n;
  tr: string;
  gloss: Gloss;
}

export type Exercise =
  | ChoiceEx
  | ListenEx
  | MatchEx
  | FillEx
  | ArrangeEx
  | TranslateEx
  | TypeEx
  | SuffixEx
  | DialogueEx
  | SpeakEx;

/* ───────────────────────── Teaching steps ───────────────────────── */

export interface Example {
  tr: string;
  gloss: Gloss;
  /** Optional colour-coded breakdown: root + suffixes. */
  parts?: { t: string; role: "root" | "suffix" | "buffer" | "subject" | "object" | "verb" | "q" }[];
}

export type TeachStep =
  | { kind: "intro"; scene: string; title: L10n; text: L10n }
  | { kind: "vocab"; title: L10n; items: string[] }
  | {
      kind: "explain";
      title: L10n;
      body: L10n;
      examples?: Example[];
      /** Notes targeted at the learner's native language. */
      compare?: { ar?: L10n; en?: L10n };
      table?: { head: L10n[]; rows: string[][] };
    }
  | { kind: "suffixDemo"; title: L10n; root: string; rootGloss: Gloss; steps: { suffix: string; gloss: Gloss; note: L10n }[] }
  | { kind: "alphabet"; title: L10n; letters: string[] }
  | { kind: "culture"; title: L10n; body: L10n; emoji: string }
  | { kind: "dialogue"; title: L10n; lines: { speaker: string; tr: string; gloss: Gloss }[] };

export type Step = TeachStep | { kind: "exercise"; ex: Exercise };

export interface Lesson {
  id: string;
  unit: string;
  order: number;
  emoji: string;
  title: L10n;
  subtitle: L10n;
  objectives: L10n[];
  vocab: string[];
  grammar: string[];
  steps: Step[];
  xp: number;
}

export interface Unit {
  id: string;
  level: CEFR;
  order: number;
  destination: L10n;
  title: L10n;
  description: L10n;
  scene: SceneId;
  lessons: string[];
  checkpoint: string;
}

export interface Test {
  id: string;
  kind: "placement" | "checkpoint" | "final" | "vocabulary" | "listening" | "reading" | "grammar";
  title: L10n;
  description: L10n;
  passMark: number; // 0..1
  unit?: string;
  level?: CEFR;
  minutes: number;
  /** Fixed exercises; generated tests build theirs at runtime. */
  exercises?: Exercise[];
}

export interface GrammarTopic {
  id: string;
  level: CEFR;
  tag: GrammarTag;
  emoji: string;
  title: L10n;
  summary: L10n;
  sections: TeachStep[];
  rules: L10n[];
  mistakes: { wrong: string; right: string; why: L10n }[];
  exercises: Exercise[];
  lessons: string[];
  vocab: string[];
}

export interface Scenario {
  id: string;
  level: CEFR;
  emoji: string;
  scene: string; // gradient scene key
  title: L10n;
  setting: L10n;
  roles: { id: string; name: string; label: L10n }[];
  lines: { speaker: string; tr: string; gloss: Gloss; register?: "formal" | "informal" }[];
  vocab: string[];
  culture: L10n;
  expressions: { tr: string; gloss: Gloss; register: "formal" | "informal" | "neutral" }[];
  questions: Exercise[];
}
