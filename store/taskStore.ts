import { create } from 'zustand';
import { Task, Priority } from '@/types';
import { db } from '@/app/config/firebase';
import { IS_DEMO_MODE } from '@/lib/demoMode';
import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';

interface TaskStore {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  filterPriority: Priority | 'all';
  setFilterPriority: (priority: Priority | 'all') => void;
  fetchTasks: (userId: string) => Promise<void>;
  addTask: (userId: string, title: string, priority: Priority, dueDate?: string) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleComplete: (taskId: string) => Promise<void>;
  reorderTasks: (userId: string, reorderedTasks: Task[]) => Promise<void>;
}

const TASKS_COLLECTION = 'tasks';
const DEMO_TASKS_KEY = 'dailyflow_demo_tasks';

const getDemoSeedTasks = (userId: string): Task[] => {
  const now = new Date().toISOString();
  return [
    {
      id: 'demo-task-1',
      title: 'Review daily priorities and schedule',
      priority: 'high',
      completed: true,
      createdAt: now,
      order: 0,
      userId,
    },
    {
      id: 'demo-task-2',
      title: 'Complete 25-minute deep focus block',
      priority: 'medium',
      completed: false,
      createdAt: now,
      order: 1,
      userId,
    },
    {
      id: 'demo-task-3',
      title: 'Buy groceries for the week',
      priority: 'low',
      completed: false,
      createdAt: now,
      order: 2,
      userId,
    },
  ];
};

const saveDemoTasks = (tasks: Task[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEMO_TASKS_KEY, JSON.stringify(tasks));
  }
};

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,
  filterPriority: 'all',

  setFilterPriority: (priority) => set({ filterPriority: priority }),

  fetchTasks: async (userId: string) => {
    set({ loading: true, error: null });
    if (IS_DEMO_MODE) {
      const saved = typeof window !== 'undefined' ? localStorage.getItem(DEMO_TASKS_KEY) : null;
      if (saved) {
        set({ tasks: JSON.parse(saved), loading: false });
      } else {
        const seed = getDemoSeedTasks(userId);
        saveDemoTasks(seed);
        set({ tasks: seed, loading: false });
      }
      return;
    }

    try {
      const tasksRef = collection(db, TASKS_COLLECTION);
      const q = query(tasksRef, where('userId', '==', userId), orderBy('order', 'asc'));

      const querySnapshot = await getDocs(q);
      const userTasks: Task[] = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: d.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      })) as Task[];

      set({ tasks: userTasks, loading: false });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      set({ error: 'Failed to fetch tasks', loading: false });
    }
  },

  addTask: async (userId: string, title: string, priority: Priority, dueDate?: string) => {
    set({ loading: true, error: null });
    if (IS_DEMO_MODE) {
      const tasks = get().tasks;
      const maxOrder = tasks.length > 0 ? Math.max(...tasks.map((t) => t.order)) : -1;
      const newTask: Task = {
        id: `demo-task-${Date.now()}`,
        title,
        priority,
        completed: false,
        dueDate: dueDate || undefined,
        createdAt: new Date().toISOString(),
        order: maxOrder + 1,
        userId,
      };
      const updated = [...tasks, newTask];
      saveDemoTasks(updated);
      set({ tasks: updated, loading: false });
      return;
    }

    try {
      const tasks = get().tasks;
      const maxOrder = tasks.length > 0 ? Math.max(...tasks.map((t) => t.order)) : 0;

      const newTaskData = {
        title,
        priority,
        completed: false,
        dueDate: dueDate || null,
        createdAt: Timestamp.now(),
        order: maxOrder + 1,
        userId,
      };

      const tasksRef = collection(db, TASKS_COLLECTION);
      const docRef = await addDoc(tasksRef, newTaskData);

      const newTask: Task = {
        id: docRef.id,
        ...newTaskData,
        createdAt: new Date().toISOString(),
        dueDate: dueDate,
      };

      set((state) => ({
        tasks: [...state.tasks, newTask],
        loading: false,
      }));
    } catch (error) {
      console.error('Error adding task:', error);
      set({ error: 'Failed to add task', loading: false });
    }
  },

  updateTask: async (taskId: string, updates: Partial<Task>) => {
    if (IS_DEMO_MODE) {
      const updated = get().tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t));
      saveDemoTasks(updated);
      set({ tasks: updated });
      return;
    }

    try {
      const taskRef = doc(db, TASKS_COLLECTION, taskId);
      await updateDoc(taskRef, updates);

      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
      }));
    } catch (error) {
      console.error('Error updating task:', error);
      set({ error: 'Failed to update task' });
    }
  },

  deleteTask: async (taskId: string) => {
    if (IS_DEMO_MODE) {
      const updated = get().tasks.filter((t) => t.id !== taskId);
      saveDemoTasks(updated);
      set({ tasks: updated });
      return;
    }

    try {
      const taskRef = doc(db, TASKS_COLLECTION, taskId);
      await deleteDoc(taskRef);

      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== taskId),
      }));
    } catch (error) {
      console.error('Error deleting task:', error);
      set({ error: 'Failed to delete task' });
    }
  },

  toggleComplete: async (taskId: string) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (IS_DEMO_MODE) {
      const updated = get().tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      saveDemoTasks(updated);
      set({ tasks: updated });
      return;
    }

    try {
      const taskRef = doc(db, TASKS_COLLECTION, taskId);
      await updateDoc(taskRef, { completed: !task.completed });

      set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        ),
      }));
    } catch (error) {
      console.error('Error toggling task:', error);
      set({ error: 'Failed to toggle task' });
    }
  },

  reorderTasks: async (userId: string, reorderedTasks: Task[]) => {
    if (IS_DEMO_MODE) {
      saveDemoTasks(reorderedTasks);
      set({ tasks: reorderedTasks });
      return;
    }

    try {
      const batch = writeBatch(db);

      reorderedTasks.forEach((task) => {
        const taskRef = doc(db, TASKS_COLLECTION, task.id);
        batch.update(taskRef, { order: task.order });
      });

      await batch.commit();

      set({ tasks: reorderedTasks });
    } catch (error) {
      console.error('Error reordering tasks:', error);
      set({ error: 'Failed to reorder tasks' });
    }
  },
}));
