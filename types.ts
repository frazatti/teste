export enum Sentiment {
  POSITIVE = 'POSITIVE',
  NEUTRAL = 'NEUTRAL',
  NEGATIVE = 'NEGATIVE',
}

export interface AnalyzedComment {
  originalText: string;
  sentiment: Sentiment;
  highlight: string; // A short excerpt or summary explaining the sentiment
}

export interface AnalysisResult {
  overallScore: number; // 0 to 100 representing customer satisfaction
  sentimentCount: {
    positive: number;
    neutral: number;
    negative: number;
  };
  keyTopics: string[]; // List of recurring topics (e.g., "Battery", "Screen", "Delivery")
  comments: AnalyzedComment[];
  summary: string; // A brief paragraph summarizing the general consensus
}

export interface DashboardData {
  input: string;
  result: AnalysisResult | null;
  loading: boolean;
  error: string | null;
}