
export type Priority = 'low' | 'medium' | 'high';

export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  category: string;
  subTasks: SubTask[];
  createdAt: number;
  isAIGenerated?: boolean;
}

export interface AICategorization {
  category: string;
  priority: Priority;
  suggestedSubTasks: string[];
}
