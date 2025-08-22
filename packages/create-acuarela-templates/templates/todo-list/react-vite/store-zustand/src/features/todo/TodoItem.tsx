// packages/create-acuarela-templates/templates/todo-list/react-vite/store-zustand/src/features/todo/TodoItem.tsx
import React, { useState, type CSSProperties } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS as DndCSS } from '@dnd-kit/utilities';
import type { UniqueIdentifier } from '@dnd-kit/core';
import { RotateCcw, Trash2, GripVertical } from 'lucide-react';
import { useTodoStore } from './useTodoStore';

export type Todo = { id: UniqueIdentifier; text: string };
interface SortableItemProps { todo: Todo }

export default function SortableItem({ todo }: SortableItemProps): React.JSX.Element {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: todo.id });
  const style: CSSProperties = { transform: DndCSS.Transform.toString(transform), transition: transition ?? undefined };

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');

  const editTodo = useTodoStore((s) => s.editTodo);
  const deleteTodo = useTodoStore((s) => s.deleteTodo);

  const handleSave = (): void => {
    if (editText.trim() && editText.trim() !== todo.text) {
      editTodo(todo.id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = (): void => { 
    console.log('handleCancel called, setting editText to:', todo.text);
    setEditText(todo.text);
    setIsEditing(false); 
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => { 
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave(); 
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  const handleDelete = (e: React.MouseEvent): void => {
    e.stopPropagation();
    e.preventDefault();
    deleteTodo(todo.id);
  };

  const handleEditClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
    e.preventDefault();
    console.log('handleEditClick called, setting editText to:', todo.text);
    setEditText(todo.text);
    setIsEditing(true);
  };

  const handleCancelClick = (e: React.MouseEvent): void => {
    console.log('handleCancelClick called');
    e.stopPropagation();
    e.preventDefault();
    handleCancel();
  };

  return (
    <div ref={setNodeRef} style={style} className="ads-t-item">
      {/* Drag handle */}
      <div {...attributes} {...listeners} className="ads-t-dragHandle">
        <GripVertical size={16} />
      </div>

      {/* Content area */}
      <div className="ads-t-content">
        {isEditing ? (
          <input 
            value={editText} 
            onChange={(e) => setEditText(e.target.value)} 
            onKeyDown={handleKeyDown} 
            onBlur={handleSave}
            className="ads-t-editInput" 
            autoFocus 
          />
        ) : (
          <span className="ads-t-text" onClick={handleEditClick}>{todo.text}</span>
        )}
      </div>

      {/* Actions */}
      <div className="ads-t-actions">
        {isEditing && (
          <button 
            type="button" 
            onClick={handleCancelClick} 
            className="ads-t-iconBtn" 
            aria-label="Revertir cambios"
            title="Revertir cambios"
            style={{ backgroundColor: 'red', color: 'white' }}
          >
            <RotateCcw size={18} />
          </button>
        )}
        <button 
          type="button" 
          onClick={handleDelete} 
          className="ads-t-iconBtn" 
          aria-label="Eliminar"
          title="Eliminar"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
