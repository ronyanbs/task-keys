import React, { useState, useEffect, useRef } from 'react';
import { IItem } from './index';

export function Keys(props: { initialData: IItem[]; sorting: 'ASC' | 'DESC' }) {
    // 1. Храним данные в стейте
    const [items, setItems] = useState<IItem[]>(props.initialData);

    // 2. Храним ID редактируемого элемента и черновик
    const [editingId, setEditingId] = useState<number | null>(null);
    const [draft, setDraft] = useState<string>('');

    const inputRef = useRef<HTMLInputElement>(null);

    // Фокусируемся на инпуте, когда начинаем редактирование
    useEffect(() => {
        if (editingId !== null && inputRef.current) {
            inputRef.current.focus();
        }
    }, [editingId]);

    // Синхронизация, если initialData меняется снаружи (на всякий случай)
    useEffect(() => {
        setItems(props.initialData);
    }, [props.initialData]);

    // Сортировка на лету
    const sortedItems = [...items].sort((a, b) =>
        props.sorting === 'ASC' ? a.id - b.id : b.id - a.id,
    );

    const startEditing = (item: IItem) => {
        setEditingId(item.id);
        setDraft(item.name);
    };

    const commitEdit = () => {
        if (editingId === null) return;
        setItems((prev) =>
            prev.map((it) =>
                it.id === editingId ? { ...it, name: draft } : it,
            ),
        );
        setEditingId(null);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setDraft('');
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitEdit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
        }
    };

    return (
        <div>
            {sortedItems.map((item) => (
                <div key={item.id} data-testid={`item-${item.id}`}>
                    {editingId === item.id ? (
                        <input
                            ref={inputRef}
                            data-testid={`input-${item.id}`} // Часто тесты ищут по testid
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={handleKeyDown}
                        />
                    ) : (
                        <span
                            data-testid={`text-${item.id}`}
                            onClick={() => startEditing(item)}
                            style={{ cursor: 'pointer' }}
                        >
                            {item.name}
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
}
