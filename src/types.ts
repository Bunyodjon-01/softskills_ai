export interface User {
  email: string;
  name: string;
  username: string;
  role: string;
}

export type ActiveModule = "dashboard" | "presentation" | "interview" | "chat";

export interface PresentationSlide {
  slideTitle: string;
  bullets: string[];
}

export interface PresentationTopic {
  topic: string;
  description: string;
  keywords: string[];
  slides?: PresentationSlide[];
  questions?: string[];
}

export interface PresentationScores {
  overall: number;
  structure: number;
  vocabulary: number;
  persuasion: number;
  grammar: number;
}

export interface PresentationFeedback {
  structure: string;
  vocabulary: string;
  persuasion: string;
  grammar: string;
}

export interface PresentationEvaluation {
  scores: PresentationScores;
  feedback: PresentationFeedback;
  keyTakeaways: string[];
  followUpQuestion: string;
}

export interface QaResult {
  score: number;
  feedback: string;
  suggestedImprovement: string;
}

export interface InterviewChallenge {
  question: string;
  context: string;
  requiresCode: boolean;
}

export interface InterviewFeedback {
  strengths: string;
  improvements: string;
  score: number;
}

export interface InterviewHistoryItem {
  question: string;
  voiceResponse: string;
  codeResponse?: string;
  feedback?: InterviewFeedback;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "colleague";
  text: string;
  timestamp: string;
}
