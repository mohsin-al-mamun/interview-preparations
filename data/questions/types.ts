export type InterviewerExpectation = {
  junior: string;
  mid: string;
  senior: string;
};

export type InterviewFrequency = "Very High" | "High" | "Medium" | "Low";

export type Question = {
  id: string;
  file: "js" | "react" | "typescript" | "html" | "css" | "browser" | "node" | "docker";
  tier: "surface" | "midground" | "bedrock";
  topic: string;
  question: string;
  answer: string;
  quickAnswer?: string;
  example?: string;
  output?: string;
  explanation?: string;
  pitfall?: string;
  interviewerExpectation?: InterviewerExpectation;
  realWorldUse?: string;
  estimatedTime?: string;
  interviewFrequency?: InterviewFrequency;
  tags?: string[];
  followUp?: string[];
  related?: string[];
};
