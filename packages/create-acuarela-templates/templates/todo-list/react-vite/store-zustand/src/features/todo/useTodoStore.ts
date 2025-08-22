// packages/create-acuarela-templates/templates/todo-list/react-vite/store-zustand/src/features/todo/useTodoStore.ts
import { create } from 'zustand';
import { arrayMove } from '@dnd-kit/sortable';
import type { UniqueIdentifier } from '@dnd-kit/core';

export type Todo = { id: UniqueIdentifier; text: string };

export type TodoState = {
  todos: Todo[];
  addTodo: (text: string) => void;
  editTodo: (id: UniqueIdentifier, text: string) => void;
  deleteTodo: (id: UniqueIdentifier) => void;
  reorderTodos: (oldIndex: number, newIndex: number) => void;
};

export const useTodoStore = create<TodoState>((set) => ({
  todos: [],
  addTodo: (text) =>
    set((state) => ({
      todos: [
        ...state.todos,
        { id: (globalThis.crypto?.randomUUID?.() ?? Date.now().toString()) as UniqueIdentifier, text }
      ]
    })),
  editTodo: (id, text) =>
    set((state) => ({ todos: state.todos.map(t => (t.id === id ? { ...t, text } : t)) })),
  deleteTodo: (id) =>
    set((state) => ({ todos: state.todos.filter(t => t.id !== id) })),
  reorderTodos: (oldIndex, newIndex) =>
    set((state) => ({ todos: arrayMove(state.todos, oldIndex, newIndex) }))
}));
