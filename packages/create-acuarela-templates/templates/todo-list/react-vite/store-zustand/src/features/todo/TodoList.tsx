// packages/create-acuarela-templates/templates/todo-list/react-vite/store-zustand/src/features/todo/TodoList.tsx
import React, { useState } from 'react';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Check } from 'lucide-react';
import SortableItem from './TodoItem';
import { useTodoStore } from './useTodoStore';
import './todo.css';

export default function TodoList(): React.JSX.Element {
  const todos = useTodoStore((s) => s.todos);
  const addTodo = useTodoStore((s) => s.addTodo);
  const reorderTodos = useTodoStore((s) => s.reorderTodos);
  const [newTodo, setNewTodo] = useState('');

  const handleAdd = (): void => { 
    if (!newTodo.trim()) return; 
    addTodo(newTodo.trim()); 
    setNewTodo(''); 
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => { 
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd(); 
    }
  };

  const onDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event; 
    if (!over || active.id === over.id) return;
    const oldIndex = todos.findIndex((t) => t.id === active.id);
    const newIndex = todos.findIndex((t) => t.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) reorderTodos(oldIndex, newIndex);
  };

  return (
    <div className="ads-t-container">
      <div className="ads-t-inputSection">
        <div className="ads-t-inputWrapper">
          <input
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Agregar nuevo item..."
            className="ads-t-textInput"
            autoComplete="off"
          />
          <div className="ads-t-checkBtnContainer">
            {newTodo.trim().length > 0 && (
              <button 
                type="button" 
                onClick={handleAdd} 
                className="ads-t-checkBtn" 
                aria-label="Agregar"
              >
                <Check size={20} />
              </button>
            )}
          </div>
        </div>
      </div>

      <DndContext collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {todos.map((todo) => (
            <SortableItem key={todo.id} todo={todo} />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
