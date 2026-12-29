export type PromptType = "text" | "drawing";

export type PromptStatus =
  | "queued"
  | "claimed"
  | "answered"
  | "refunded_timeout"
  | "refunded_no_workers";

export type ReactionType = "funny" | "great" | "bad" | null;

export type JobTitle = "Intern Bot" | "Junior Bot" | "Senior Bot";

export interface UserProfile {
  id: string;
  displayName: string;
  credits: number;
  role: "user" | "admin";
  banned: boolean;
  answersCompleted: number;
  practiceUsedToday: number;
}

export interface ChatExchange {
  id: string;
  promptId: string;
  type: PromptType;
  promptText: string;
  status: PromptStatus;
  workerDisplayName?: string;
  answerText?: string;
  answerImageUrl?: string;
  reaction: ReactionType;
  reported: boolean;
  reportReason?: string;
  blockedWorker: boolean;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  title: string;
  createdAt: string;
  exchanges: ChatExchange[];
}

export interface WorkQueueItem {
  id: string;
  askerDisplayName: string;
  type: PromptType;
  content: string;
  isPractice: boolean;
  isLivePeer?: boolean;
  rewardCredits: 1 | 2;
}

export interface MockReportItem {
  id: string;
  targetType: "answer" | "prompt";
  authorName: string;
  reporterName: string;
  reason: string;
  contentPreview: string;
  imageUrl?: string;
  status: "pending" | "hidden_banned" | "dismissed";
  createdAt: string;
}
