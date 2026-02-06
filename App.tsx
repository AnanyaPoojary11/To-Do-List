
import React, { useState, useEffect, useCallback } from 'react';
import { Task, Priority, SubTask } from './types';
import { TaskItem } from './components/TaskItem';
import { getSmartTaskInsights, decomposeTask } from './services/geminiService';
import { Plus, Search, Filter, Sparkles, Layout, CheckCircle2, ListTodo, Calendar, Zap, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [decomposingId, setDecomposingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('taskmind_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load tasks", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('taskmind_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    setIsAiLoading(true);
    try {
      // Create temporary task
      const tempId = Date.now().toString();
      const newTask: Task = {
        id: tempId,
        text: inputValue,
        completed: false,
        priority: 'medium',
        category: 'General',
        subTasks: [],
        createdAt: Date.now(),
      };

      setTasks(prev => [newTask, ...prev]);
      setInputValue('');

      // Get AI enhancements
      const insights = await getSmartTaskInsights(inputValue);
      
      setTasks(prev => prev.map(t => t.id === tempId ? {
        ...t,
        category: insights.category,
        priority: insights.priority,
        subTasks: insights.suggestedSubTasks.map(text => ({
          id: Math.random().toString(36).substr(2, 9),
          text,
          completed: false
        }))
      } : t));

    } catch (error) {
      console.error("AI Enrichment failed", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const toggleSubTask = (taskId: string, subTaskId: string) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? {
        ...task,
        subTasks: task.subTasks.map(st => 
          st.id === subTaskId ? { ...st, completed: !st.completed } : st
        )
      } : task
    ));
  };

  const handleDecompose = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    setDecomposingId(taskId);
    try {
      const subtaskTexts = await decomposeTask(task.text);
      const newSubTasks: SubTask[] = subtaskTexts.map(text => ({
        id: Math.random().toString(36).substr(2, 9),
        text,
        completed: false
      }));

      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, subTasks: [...t.subTasks, ...newSubTasks] } : t));
    } catch (error) {
      console.error("Decomposition failed", error);
    } finally {
      setDecomposingId(null);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesFilter = 
      filter === 'all' ? true :
      filter === 'active' ? !task.completed :
      task.completed;
    
    const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    active: tasks.filter(t => !t.completed).length,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-slate-200 p-6 space-y-8 sticky top-0 h-screen">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white">
            <Zap className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">TaskMind AI</h1>
        </div>

        <nav className="space-y-1">
          <button 
            onClick={() => setFilter('all')}
            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${filter === 'all' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className="flex items-center gap-3">
              <Layout className="w-5 h-5" />
              <span className="font-medium">All Tasks</span>
            </div>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{stats.total}</span>
          </button>
          <button 
            onClick={() => setFilter('active')}
            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${filter === 'active' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className="flex items-center gap-3">
              <ListTodo className="w-5 h-5" />
              <span className="font-medium">Active</span>
            </div>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{stats.active}</span>
          </button>
          <button 
            onClick={() => setFilter('completed')}
            className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${filter === 'completed' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">Completed</span>
            </div>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{stats.completed}</span>
          </button>
        </nav>

        <div className="mt-auto p-4 bg-indigo-600 rounded-2xl text-white relative overflow-hidden group">
          <div className="relative z-10">
            <h4 className="font-bold mb-1">AI Powered</h4>
            <p className="text-xs text-indigo-100 mb-3 opacity-90">Gemini analyzes your tasks for priority and steps.</p>
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-white/20 w-fit px-2 py-1 rounded-full">
              <Sparkles className="w-3 h-3" />
              Smart Mode
            </div>
          </div>
          <Sparkles className="absolute -right-2 -bottom-2 w-20 h-20 text-indigo-500 opacity-20 group-hover:scale-110 transition-transform" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-10 space-y-8">
        {/* Mobile Header */}
        <div className="flex md:hidden items-center justify-between mb-4">
           <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
              <Zap className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">TaskMind</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setFilter('all')} className={`p-2 rounded-lg ${filter === 'all' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}><Layout className="w-5 h-5" /></button>
            <button onClick={() => setFilter('active')} className={`p-2 rounded-lg ${filter === 'active' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}><ListTodo className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Search & Stats Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tasks or categories..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center justify-end gap-4 text-sm text-slate-500 font-medium">
             <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 flex-1 md:flex-initial text-center shadow-sm">
                <span className="text-indigo-600 font-bold mr-1">{stats.active}</span> Active
             </div>
             <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 flex-1 md:flex-initial text-center shadow-sm">
                <span className="text-green-600 font-bold mr-1">{stats.completed}</span> Done
             </div>
          </div>
        </div>

        {/* Task Input */}
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-lg focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
          <form onSubmit={addTask} className="flex items-center gap-2">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="What needs to be done?"
              className="flex-1 px-4 py-3 bg-transparent outline-none text-lg placeholder:text-slate-300"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim() || isAiLoading}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md active:scale-95"
            >
              {isAiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
              <span>{isAiLoading ? 'Analyzing...' : 'Add Task'}</span>
            </button>
          </form>
        </div>

        {/* Task List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
              {filter.charAt(0).toUpperCase() + filter.slice(1)} Tasks
            </h2>
            <div className="text-xs text-slate-400 flex items-center gap-1">
               <Sparkles className="w-3 h-3" />
               AI Categorization Enabled
            </div>
          </div>

          <div className="space-y-3">
            {filteredTasks.length > 0 ? (
              filteredTasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTask} 
                  onDelete={deleteTask}
                  onToggleSubTask={toggleSubTask}
                  onDecompose={handleDecompose}
                  isDecomposing={decomposingId === task.id}
                />
              ))
            ) : (
              <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-slate-300">
                <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <ListTodo className="w-8 h-8" />
                </div>
                <h3 className="text-slate-900 font-bold text-lg mb-1">Clean slate!</h3>
                <p className="text-slate-500 max-w-xs mx-auto">Add a task above. Try describing something complex to see Gemini break it down.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Help Overlay - Mobile Only */}
        <div className="fixed bottom-6 right-6 md:hidden">
          <button className="bg-indigo-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform active:scale-95">
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </main>
    </div>
  );
};

export default App;
