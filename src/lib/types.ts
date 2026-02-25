export interface ProblemItem {
  question: string;
  correct_answer: string;
  answer_type: "text" | "number" | "boolean" | "integer";
  svg_hints?: string[];
}

// State of the agent, make sure this aligns with your agent's state.
export type AgentState = {
  topic_statement: string;
  sample_problems: {
    problems: ProblemItem[];
  };
}
