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
import { useState } from "react";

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
            title: "Generative UI",
            message: "Get the weather in San Francisco.",
          },
          {
            title: "Frontend Tools",
            message: "Set the theme to green.",
          },
          {
            title: "Write Agent State",
            message: "Add a proverb about AI.",
          },
          {
            title: "Update Agent State",
            message:
              "Please remove 1 random proverb from the list if there are any.",
          },
          {
            title: "Read Agent State",
            message: "What are the proverbs?",
          },
        ]}
      >
        <YourMainContent themeColor={themeColor} />
      </CopilotSidebar>
    </main>
  );
}

function YourMainContent({ themeColor }: { themeColor: string }) {
  // 🪁 Shared State: https://docs.copilotkit.ai/adk/shared-state
  const { state, setState } = useCoAgent<AgentState>({
    name: "tutor",
    initialState: {
      sample_problems: [
        {
          question: "What is 8 x 9?",
          correct_answer: "72",
          answer_type: "integer",
        },
        {
          question: "What is 56 ÷ 7?",
          correct_answer: "8",
          answer_type: "integer",
        },
        {
          question: "What is 11 x 12?",
          correct_answer: "132",
          answer_type: "integer",
        },
      ],
    },
  });

  //🪁 Generative UI: https://docs.copilotkit.ai/adk/generative-ui
  useRenderToolCall(
    {
      name: "get_weather",
      description: "Get the weather for a given location.",
      parameters: [{ name: "location", type: "string", required: true }],
      render: ({ args, result }) => {
        return <WeatherCard location={args.location} themeColor={themeColor} />;
      },
    },
    [themeColor],
  );

  console.log(state);

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="h-screen flex justify-center items-center flex-col transition-colors duration-300"
    >
      {state &&
        state.sample_problems?.map((problem) => (
          <ProblemItemCard key={problem.question} problem={problem} />
        ))}
    </div>
  );
}
