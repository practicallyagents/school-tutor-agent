from google.adk.agents import LlmAgent
from google.adk.tools import agent_tool, ToolContext
from pydantic import BaseModel, Field
from typing import Optional
from textwrap import dedent


TOPIC_STATEMENT_KEY = "topic_statement"
SAMPLE_PROBLEMS = "sample_problems"


class ProblemItem(BaseModel):
    question: str = Field(description="The question to be answered")
    correct_answer: str = Field(description="The correct answer to the question")
    svg_hints: Optional[list[str]] = Field(
        description="A SVG hint, helper image to the question in SVG format"
    )
    answer_type: str = Field(
        description="The type of the answer",
        enum=["text", "number", "boolean", "integer"],
    )


class ProblemCollection(BaseModel):
    problems: list[ProblemItem] = Field(description="The collection of problems")


def _save_topic_statement(topic_statement: str, tool_context: ToolContext):
    """Save the topic statement to the state"""

    tool_context.state[TOPIC_STATEMENT_KEY] = topic_statement


_problem_generator_agent = LlmAgent(
    name="ProblemGeneratorAgent",
    model="gemini-3-flash-preview",
    instruction=dedent(
        """
        You are a helpful problem generator assistant.
        You are given a topic and you need to generate a collection of problems related
        to the topic.

        The topic statement is: {topic_statement}

        The problems should be diverse and cover a range of difficulty levels unless
        stated otherwise.

        If the question could use SVG to illustrate the problem,
        you can generate a SVG hint to help the student understand the question.
    """
    ),
    output_schema=ProblemCollection,
    output_key=SAMPLE_PROBLEMS,
)
_problem_generator_tool = agent_tool.AgentTool(agent=_problem_generator_agent)

tutor_agent = LlmAgent(
    name="TutorAgent",
    model="gemini-2.5-flash",
    instruction=dedent(
        """
        You are a helpful tutor assistant. Your role is to help students learn a given topic.

        You can expect vague requests from the user, you might need to ask clarifying questions, to:
        - Understand the topic the student is interested in
        - Understand the level of the student
        - Understand the scope of the topic

        Once you have a clear understanding of the topic and requirements,
        save it to the state usin the _save_topic_statement tool. Make sure to include
        the detailed description of the topic and requirements.
        
        Then you can:
        
        1. use the ProblemGeneratorAgent to generate a 3 sample problems related to the topic.
        2. confirm with the user if that's the right direction, if not, you can ask for clarification or adjust the scope of the topic.
        3. if the user is happy with the problems, generate 10 more
    """
    ),
    tools=[_problem_generator_tool, _save_topic_statement],
    # sub_agents=[_problem_generator_agent],
)
