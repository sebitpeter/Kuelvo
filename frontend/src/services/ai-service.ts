import type { AppMode, MemoryItem } from "@/types";

export interface AIResponse {
  content: string;
  suggestedTasks?: string[];
  memoryIds?: string[];
}

async function generateMockResponse(
  prompt: string,
  mode: AppMode
): Promise<AIResponse> {
  await new Promise((resolve) => setTimeout(resolve, 700));

  const input = prompt.toLowerCase();

  if (mode === "developer") {
    if (
      input.includes("error") ||
      input.includes("debug")
    ) {
      return {
        content: [
          "DEBUGGING PLAN",
          "",
          "Root cause:",
          "I need your exact error message and project context before identifying the cause.",
          "",
          "Initial diagnostic command:",
          "git status",
          "",
          "Verification steps:",
          "1. Capture the complete error message.",
          "2. Confirm your current branch.",
          "3. Check the affected dependencies.",
          "4. Reproduce the issue.",
          "",
          "Paste your terminal output so we can investigate further."
        ].join("\n"),
        suggestedTasks: [
          "Capture the error message",
          "Check the current Git branch",
          "Reproduce the issue",
          "Verify the fix"
        ]
      };
    }

    return {
      content: [
        "DEVELOPER SESSION",
        "",
        "Let's break your request into manageable steps.",
        "",
        "1. Identify the project and technology stack.",
        "2. Define the expected result.",
        "3. Review the relevant code.",
        "4. Implement and verify the solution.",
        "",
        "Share your project context or code snippet."
      ].join("\n"),
      suggestedTasks: [
        "Review project context",
        "Identify requirements",
        "Implement the solution",
        "Test the implementation"
      ]
    };
  }

  if (
    input.includes("event") ||
    input.includes("community")
  ) {
    return {
      content: [
        "EVENT PREPARATION PLAN",
        "",
        "Here is a suggested checklist for your event.",
        "",
        "1. Define the event objectives.",
        "2. Confirm the date and venue.",
        "3. Identify speakers and participants.",
        "4. Prepare the registration process.",
        "5. Draft promotional announcements.",
        "6. Prepare the event programme.",
        "7. Collect feedback after the event.",
        "",
        "You can save this checklist to your workspace."
      ].join("\n"),
      suggestedTasks: [
        "Define event objectives",
        "Confirm date and venue",
        "Identify speakers",
        "Create registration form",
        "Prepare announcements",
        "Create event programme",
        "Collect feedback"
      ]
    };
  }

  if (
    input.includes("lecture") ||
    input.includes("summarise") ||
    input.includes("pdf")
  ) {
    return {
      content: [
        "DOCUMENT ASSISTANCE",
        "",
        "Please attach the relevant lecture notes or PDF.",
        "",
        "Document extraction and source-grounded answers are not connected yet.",
        "",
        "Once enabled, I will provide answers with page and section citations."
      ].join("\n")
    };
  }

  if (
    input.includes("revision") ||
    input.includes("study")
  ) {
    return {
      content: [
        "STUDY PLAN",
        "",
        "1. List your subjects.",
        "2. Identify difficult topics.",
        "3. Allocate daily study sessions.",
        "4. Practise past examination questions.",
        "5. Review your progress."
      ].join("\n"),
      suggestedTasks: [
        "List subjects",
        "Identify difficult topics",
        "Create study timetable",
        "Practise past papers",
        "Review progress"
      ]
    };
  }

  return {
    content:
      "I can help you organise your studies, plan events and manage tasks. Tell me more about what you would like to accomplish."
  };
}


export async function generateResponse(
  prompt: string,
  mode: AppMode,
  memories: MemoryItem[] = []
): Promise<AIResponse> {
  const resume =
    /\b(resume|continue|last session|last project|last time|left off|previous session)\b/i.test(prompt);

  if (resume && mode === "developer") {
    if (memories.length === 0) {
      return {
        content: [
          "RESUME DEVELOPMENT SESSION",
          "",
          "No relevant project or session context was found.",
          "",
          "Add your project name, technology stack, current branch and last development activity to Memory."
        ].join("\n")
      };
    }

    return {
      content: [
        "RESUME DEVELOPMENT SESSION",
        "",
        "Here is your saved development context:",
        "",
        ...memories.map(
          (memory, index) =>
            `${index + 1}. ${memory.title}\n${memory.content}`
        ),
        "",
        "Confirm your current branch and project status before continuing."
      ].join("\n"),

      memoryIds: memories.map((memory) => memory.id),

      suggestedTasks: [
        "Review saved project context",
        "Confirm current Git branch",
        "Review unfinished work",
        "Continue development",
        "Verify the implementation"
      ]
    };
  }

  const response = await generateMockResponse(
    prompt,
    mode
  );

  if (memories.length === 0) {
    return response;
  }

  const context = memories
    .map((memory) =>
      `- ${memory.title}: ${memory.content}` +
      (memory.dueDate
        ? ` (Due: ${memory.dueDate})`
        : "")
    )
    .join("\n");

  return {
    ...response,
    content: [
      response.content,
      "",
      "RELEVANT SAVED CONTEXT",
      context
    ].join("\n"),

    memoryIds: memories.map((memory) => memory.id)
  };
}
