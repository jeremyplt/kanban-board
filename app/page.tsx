"use client";
import { useState, useEffect } from "react";

interface Card { id: string; title: string; description: string; color: string; }
interface Column { id: string; title: string; cards: Card[]; }

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = "kanban-data";
const COLORS = ["bg-blue-500/20", "bg-green-500/20", "bg-yellow-500/20", "bg-red-500/20", "bg-purple-500/20"];

export default function Home() {
  const [columns, setColumns] = useState<Column[]>([
    { id: uid(), title: "Backlog", cards: [] },
    { id: uid(), title: "In Progress", cards: [] },
    { id: uid(), title: "Review", cards: [] },
    { id: uid(), title: "Done", cards: [] },
  ]);
  const [dragging, setDragging] = useState<{ colId: string; cardId: string } | null>(null);

  useEffect(() => { const s = localStorage.getItem(KEY); if (s) setColumns(JSON.parse(s)); }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(columns)); }, [columns]);

  const addCard = (colId: string) => {
    const title = prompt("Card title:");
    if (!title) return;
    const card: Card = { id: uid(), title, description: "", color: COLORS[Math.floor(Math.random() * COLORS.length)] };
    setColumns(columns.map((c) => c.id === colId ? { ...c, cards: [...c.cards, card] } : c));
  };

  const removeCard = (colId: string, cardId: string) => {
    setColumns(columns.map((c) => c.id === colId ? { ...c, cards: c.cards.filter((card) => card.id !== cardId) } : c));
  };

  const moveCard = (fromCol: string, cardId: string, toCol: string) => {
    const card = columns.find((c) => c.id === fromCol)?.cards.find((c) => c.id === cardId);
    if (!card || fromCol === toCol) return;
    setColumns(columns.map((c) => {
      if (c.id === fromCol) return { ...c, cards: c.cards.filter((cd) => cd.id !== cardId) };
      if (c.id === toCol) return { ...c, cards: [...c.cards, card] };
      return c;
    }));
  };

  const addColumn = () => {
    const title = prompt("Column title:");
    if (!title) return;
    setColumns([...columns, { id: uid(), title, cards: [] }]);
  };

  const removeColumn = (colId: string) => {
    setColumns(columns.filter((c) => c.id !== colId));
  };

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">📋 Kanban Board</h1>
        <button onClick={addColumn} className="bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-lg text-sm">+ Column</button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((col) => (
          <div
            key={col.id}
            className="bg-gray-900 rounded-xl border border-gray-800 min-w-[280px] w-[280px] flex-shrink-0"
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => { if (dragging) { moveCard(dragging.colId, dragging.cardId, col.id); setDragging(null); } }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
              <h2 className="font-semibold text-sm">{col.title}</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{col.cards.length}</span>
                <button onClick={() => removeColumn(col.id)} className="text-gray-600 hover:text-red-400 text-xs">×</button>
              </div>
            </div>
            <div className="p-2 space-y-2 min-h-[100px]">
              {col.cards.map((card) => (
                <div
                  key={card.id}
                  draggable
                  onDragStart={() => setDragging({ colId: col.id, cardId: card.id })}
                  onDragEnd={() => setDragging(null)}
                  className={`${card.color} rounded-lg p-3 cursor-grab active:cursor-grabbing border border-transparent hover:border-gray-700`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{card.title}</span>
                    <button onClick={() => removeCard(col.id, card.id)} className="text-gray-500 hover:text-red-400 text-xs">×</button>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => addCard(col.id)} className="w-full text-center py-2 text-sm text-gray-500 hover:text-white hover:bg-gray-800/50 rounded-b-xl">
              + Add Card
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
