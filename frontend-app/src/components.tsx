import React from "react";
import { Users, Receipt, X } from "lucide-react";

interface Group {
  id: number;
  name: string;
  members: string[];
}

interface Expense {
  id: number;
  groupId: number;
  description: string;
  amount: number;
  payer: string;
  date: string;
}

export const GroupCard: React.FC<{ group: Group }> = ({ group }) => (
  <div className="bg-slate-900/40 border border-slate-800/50 p-6 rounded-2xl hover:bg-slate-800/40 transition-all duration-300 group cursor-pointer">
    <div className="flex items-center justify-between mb-4">
      <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 group-hover:scale-110 transition-transform">
        <Users size={24} />
      </div>
      <div className="flex -space-x-2">
        {group.members.slice(0, 3).map((m, i) => (
          <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-400">
            {m.slice(0, 2)}
          </div>
        ))}
        {group.members.length > 3 && (
          <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-400">
            +{group.members.length - 3}
          </div>
        )}
      </div>
    </div>
    <h3 className="text-lg font-bold text-white mb-1">{group.name}</h3>
    <p className="text-sm text-slate-500">{group.members.length} members</p>
  </div>
);

export const ExpenseItem: React.FC<{ expense: Expense }> = ({ expense }) => (
  <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-800/30 transition-all duration-300 border border-transparent hover:border-slate-800/50 group">
    <div className="p-3 bg-slate-800/50 rounded-xl text-slate-400">
      <Receipt size={20} />
    </div>
    <div className="flex-1">
      <h4 className="font-semibold text-white">{expense.description}</h4>
      <p className="text-xs text-slate-500">Paid by <span className="text-slate-400">{expense.payer}</span> • {expense.date}</p>
    </div>
    <div className="text-right">
      <p className="font-bold text-white">{expense.amount} XLM</p>
      <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">Split Equal</p>
    </div>
  </div>
);

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-[#0d0d11] border border-slate-800/60 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl shadow-purple-500/5">
        <div className="p-6 border-b border-slate-800/50 flex justify-between items-center">
          <h3 className="text-xl font-bold text-white">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-800/50 rounded-lg text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
