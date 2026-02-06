
import React, { useState } from 'react';
import { Task, SubTask } from '../types';
import { CheckCircle, Circle, Trash2, ChevronDown, ChevronRight, Sparkles, Plus, X } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleSubTask: (taskId: string, subTaskId: string) => void;
  onDecompose: (id: string) => void;
  isDecomposing: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  onToggle, 
  onDelete, 
  onToggleSubTask,
  onDecompose,
  isDecomposing
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const priorityColors = {
    low: 'bg-blue-100 text-blue-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-700',
  };

  const completedSubtasks = task.subTasks.filter(st => st.completed).length;

  return (
    <div className={`group bg-white rounded-xl border border-gray-200 shadow-sm transition-all duration-200 hover:shadow-md ${task.completed ? 'opacity-75' : ''}`}>
      <div className="p-4 flex items-start gap-4">
        <button 
          onClick={() => onToggle(task.id)}
          className="mt-1 text-gray-400 hover:text-indigo-600 transition-colors"
        >
          {task.completed ? (
            <CheckCircle className="w-6 h-6 text-indigo-600 fill-indigo-50" />
          ) : (
            <Circle className="w-6 h-6" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${priorityColors[task.priority]}`}>
              {task.priority}
            </span>
            <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {task.category}
            </span>
            {task.subTasks.length > 0 && (
              <span className="text-[10px] font-medium text-gray-400">
                {completedSubtasks}/{task.subTasks.length} subtasks
              </span>
            )}
          </div>
          
          <h3 className={`text-gray-900 font-medium break-words ${task.completed ? 'line-through text-gray-400' : ''}`}>
            {task.text}
          </h3>
        </div>

        <div className="flex items-center gap-1">
          <button 
            onClick={() => onDecompose(task.id)}
            disabled={isDecomposing || task.subTasks.length > 0}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all disabled:opacity-30"
            title="AI Decompose"
          >
            <Sparkles className={`w-4 h-4 ${isDecomposing ? 'animate-pulse' : ''}`} />
          </button>
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all"
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
          <button 
            onClick={() => onDelete(task.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-14 pb-4 space-y-2 animate-in slide-in-from-top-2 duration-200">
          {task.subTasks.length === 0 ? (
            <p className="text-sm text-gray-400 italic">No subtasks. Try AI Decompose!</p>
          ) : (
            task.subTasks.map(subTask => (
              <div 
                key={subTask.id} 
                className="flex items-center gap-3 py-1 text-sm group/sub"
                onClick={() => onToggleSubTask(task.id, subTask.id)}
              >
                <button className="text-gray-400 group-hover/sub:text-indigo-500">
                  {subTask.completed ? (
                    <CheckCircle className="w-4 h-4 text-indigo-500" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </button>
                <span className={`${subTask.completed ? 'line-through text-gray-400' : 'text-gray-600'}`}>
                  {subTask.text}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
