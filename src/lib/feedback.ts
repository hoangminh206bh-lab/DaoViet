export type FeedbackDraft = {
  topic: string;
  message: string;
  updatedAt: string;
};

export const emptyFeedbackDraft: FeedbackDraft = {
  topic: "ux",
  message: "",
  updatedAt: "",
};