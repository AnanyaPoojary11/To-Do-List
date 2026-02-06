
import { GoogleGenAI, Type } from "@google/genai";
import { AICategorization, Priority } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartTaskInsights = async (taskText: string): Promise<AICategorization> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following task and provide a JSON response with a suitable category, a priority level (low, medium, high), and 3-5 subtasks to achieve it: "${taskText}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: "A one or two word category for the task (e.g., Work, Health, Personal, Finance).",
          },
          priority: {
            type: Type.STRING,
            description: "The priority level: 'low', 'medium', or 'high'.",
          },
          suggestedSubTasks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of actionable sub-steps.",
          },
        },
        required: ["category", "priority", "suggestedSubTasks"],
      },
    },
  });

  return JSON.parse(response.text) as AICategorization;
};

export const decomposeTask = async (taskText: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Break down this task into 5 clear, actionable subtasks: "${taskText}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subtasks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["subtasks"],
      },
    },
  });

  const data = JSON.parse(response.text);
  return data.subtasks;
};
