"use client";

import { WeatherCard } from "@/components/weather";
import { ProblemItemCard } from "@/components/problem-item";
import { AgentState } from "@/lib/types";
import {
  useCoAgent,
  useDefaultTool,
  useFrontendTool,
  useHumanInTheLoop,
  useRenderToolCall,
} from "@copilotkit/react-core";
import { CopilotKitCSSProperties, CopilotSidebar } from "@copilotkit/react-ui";
import { useState, useEffect, useRef } from "react";
import { ErrorBoundary } from "@/components/error-boundary";

export default function CopilotKitPage() {
  const [themeColor, setThemeColor] = useState("#6366f1");

  // 🪁 Frontend Actions: https://docs.copilotkit.ai/adk/frontend-actions
  // useFrontendTool({
  //   name: "setThemeColor",
  //   parameters: [
  //     {
  //       name: "themeColor",
  //       description: "The theme color to set. Make sure to pick nice colors.",
  //       required: true,
  //     },
  //   ],
  //   handler({ themeColor }) {
  //     setThemeColor(themeColor);
  //   },
  // });

  return (
    <main
      style={
        { "--copilot-kit-primary-color": themeColor } as CopilotKitCSSProperties
      }
    >
      <CopilotSidebar
        disableSystemMessage={true}
        clickOutsideToClose={false}
        defaultOpen={true}
        labels={{
          title: "Popup Assistant",
          initial: "👋 Hi, there! You're chatting with an agent.",
        }}
        suggestions={[
          {
            title: "Geometry Problems",
            message: "My 9yo has geometry test. It's mostly about recognizing and naming 2D shapes.",
          },
        ]}
      >
        <ErrorBoundary>
          <YourMainContent themeColor={themeColor} />
        </ErrorBoundary>
      </CopilotSidebar>
    </main>
  );
}

function YourMainContent({ themeColor }: { themeColor: string }) {
  // 🪁 Shared State: https://docs.copilotkit.ai/adk/shared-state
  const { state, setState } = useCoAgent<AgentState>({
    name: "tutor",
    initialState: {
      sample_problems: {
        problems: [
          // {
          //   question: "What is 8 x 9?",
          //   correct_answer: "72",
          //   answer_type: "integer",
          // },
          // {
          //   question: "What is 56 ÷ 7?",
          //   correct_answer: "8",
          //   answer_type: "integer",
          // },
          // {
          //   question: "What is 11 x 12?",
          //   correct_answer: "132",
          //   answer_type: "integer",
          // },
        ],
      },
    },
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const problemsRef = useRef(state.sample_problems?.problems);

  useEffect(() => {
    if (state.sample_problems?.problems !== problemsRef.current) {
      problemsRef.current = state.sample_problems?.problems;
      setCurrentIndex(0);
    }
  }, [state.sample_problems?.problems]);

  //🪁 Generative UI: https://docs.copilotkit.ai/adk/generative-ui
  // useRenderToolCall(
  //   {
  //     name: "get_weather",
  //     description: "Get the weather for a given location.",
  //     parameters: [{ name: "location", type: "string", required: true }],
  //     render: ({ args, result }) => {
  //       return <WeatherCard location={args.location} themeColor={themeColor} />;
  //     },
  //   },
  //   [themeColor],
  // );

  const problems = state.sample_problems?.problems ?? [];
  const allDone = currentIndex >= problems.length;

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="h-screen flex justify-center items-center flex-col transition-colors duration-300 overflow-y-auto gap-4 px-6"
    >
      {allDone ? (
        <div className="bg-white/20 backdrop-blur-md p-8 rounded-xl shadow-xl text-center">
          <p className="text-white text-2xl font-bold mb-2">All done!</p>
          <p className="text-white/80">You completed all {problems.length} problems.</p>
        </div>
      ) : (
        <>
          <p className="text-white/70 text-sm font-medium">
            Problem {currentIndex + 1} of {problems.length}
          </p>
          <ProblemItemCard
            key={currentIndex}
            problem={problems[currentIndex]}
            onSolved={() => setCurrentIndex((i) => i + 1)}
          />
        </>
      )}
    </div>
  );
}
