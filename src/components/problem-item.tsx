"use client";

import { useState } from "react";
import { ProblemItem } from "@/lib/types";

export interface ProblemItemCardProps {
  problem: ProblemItem;
  onSolved?: () => void;
}

export function ProblemItemCard({ problem, onSolved }: ProblemItemCardProps) {
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(
    null,
  );

  const handleSubmit = () => {
    const normalizedAnswer = answer.trim().toLowerCase();
    const normalizedCorrect = problem.correct_answer.trim().toLowerCase();
    const isCorrect = normalizedAnswer === normalizedCorrect;
    setFeedback(isCorrect ? "correct" : "incorrect");
    if (isCorrect) {
      onSolved?.();
    }
  };

  const inputType =
    problem.answer_type === "number" || problem.answer_type === "integer"
      ? "number"
      : "text";
  const isBoolean = problem.answer_type === "boolean";

  return (
    <div className="bg-white/20 backdrop-blur-md p-6 rounded-xl shadow-xl w-full max-w-lg">
      <p className="text-white text-lg font-medium mb-4">{problem.question}</p>

      <div className="flex items-center gap-3">
        {(problem.svg_hints || []).filter(Boolean).map((hint, index) => (
          <div key={index} dangerouslySetInnerHTML={{ __html: hint }} />
        ))}
      </div>

      <div className="flex items-center gap-3">
        {isBoolean ? (
          <label className="flex items-center gap-2 text-white cursor-pointer">
            <input
              type="checkbox"
              checked={answer === "true"}
              onChange={(e) => {
                setAnswer(e.target.checked ? "true" : "false");
                setFeedback(null);
              }}
              className="w-5 h-5 rounded accent-white"
            />
            <span>{answer === "true" ? "True" : "False"}</span>
          </label>
        ) : (
          <input
            type={inputType}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setFeedback(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
            }}
            placeholder="Your answer..."
            className="flex-1 bg-white/15 text-white placeholder-white/50 px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-white/40"
          />
        )}

        <button
          onClick={handleSubmit}
          className="bg-white/25 hover:bg-white/35 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Check
        </button>
      </div>

      {feedback && (
        <p
          className={`mt-3 font-medium ${feedback === "correct" ? "text-green-300" : "text-red-300"}`}
        >
          {feedback === "correct"
            ? "Correct!"
            : `Incorrect. The answer is: ${problem.correct_answer}`}
        </p>
      )}
    </div>
  );
}
