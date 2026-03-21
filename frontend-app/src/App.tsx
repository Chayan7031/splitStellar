import React, { useState } from "react";
import { 
  Users, 
  Wallet, 
  LayoutDashboard, 
  Receipt, 
  ArrowUpRight, 
  ArrowDownLeft,
  ChevronRight,
  HandCoins,
  Search,
  Plus
} from "lucide-react";
import { connectWallet, createGroup, addExpense } from "./StellarService";
import { GroupCard, ExpenseItem, Modal } from "./components";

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

const App: React.FC = () => {
  const [activeTab, setActiveTab ] = useState<"dashboard" | "groups" | "expenses">("dashboard");
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Modals state
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Form states
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupMembers, setNewGroupMembers] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState("");
  const [newExpenseDesc, setNewExpenseDesc] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");

  const [groups ] = useState<Group[]>([
    { id: 1, name: "Apartment 4B", members: ["GB...123", "GC...456", "GD...789"] },
    { id: 2, name: "Road Trip 2024", members: ["GB...123", "GD...789"] }
  ]);

  const [expenses ] = useState<Expense[]>([
    { id: 1, groupId: 1, description: "Electricity Bill", amount: 45.20, payer: "GB...123", date: "2024-03-20" },
    { id: 2, groupId: 1, description: "Grocery Store", amount: 120.00, payer: "GC...456", date: "2024-03-18" }
  ]);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const pk = await connectWallet();
      setAddress(pk);
    } catch (e) {
      console.error(e);
      alert("Failed to connect wallet.");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    setIsSubmitting(true);
    try {
      const membersArray = newGroupMembers.split(",").map(m => m.trim()).filter(m => m !== "");
      await createGroup(newGroupName, membersArray);
      alert("Group created successfully on-chain!");
      setIsGroupModalOpen(false);
      setNewGroupName("");
      setNewGroupMembers("");
    } catch (e: any) {
      console.error(e);
      alert("Error: " + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddExpense = async () => {
    if (!newExpenseAmount || !newExpenseDesc || !selectedGroupId) return;
    setIsSubmitting(true);
    try {
      await addExpense(Number(selectedGroupId), Number(newExpenseAmount), newExpenseDesc);
      alert("Expense split successfully on-chain!");
      setIsExpenseModalOpen(false);
      setNewExpenseAmount("");
      setNewExpenseDesc("");
    } catch (e: any) {
      console.error(e);
      alert("Error: " + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0c] text-slate-200 font-sans selection:bg-purple-500/30 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/50 bg-[#0d0d11]/80 backdrop-blur-xl flex flex-col p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10 group">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
            <HandCoins size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            SplitStellar
          </h1>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "groups", label: "Groups", icon: Users },
            { id: "expenses", label: "Expenses", icon: Receipt }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                activeTab === item.id 
                  ? "bg-slate-800/50 text-white shadow-sm ring-1 ring-slate-700/50" 
                  : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/20"
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800/50">
          {address ? (
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/50">
              <p className="text-xs text-slate-500 mb-1 font-medium uppercase tracking-wider">Connected</p>
              <p className="text-sm font-mono truncate text-white">{address}</p>
            </div>
          ) : (
            <button 
              onClick={handleConnect}
              disabled={isConnecting}
              className="w-full flex items-center justify-center gap-2 bg-white text-black font-semibold py-3 rounded-xl hover:bg-slate-100 active:scale-95 transition-all duration-300"
            >
              <Wallet size={18} />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto w-full max-h-screen custom-scrollbar">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-extrabold text-white mb-2 capitalize tracking-tight">
              {activeTab}
            </h2>
            <p className="text-slate-500 font-medium">Manage your decentralized expenses with ease.</p>
          </div>
          <button 
            onClick={() => activeTab === "groups" ? setIsGroupModalOpen(true) : setIsExpenseModalOpen(true)}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-8 py-3.5 rounded-2xl shadow-xl shadow-purple-600/20 active:scale-95 transition-all duration-300 font-bold"
          >
            <Plus size={22} strokeWidth={3} />
            {activeTab === "groups" ? "New Group" : "New Expense"}
          </button>
        </header>

        {activeTab === "dashboard" && (
          <div className="space-y-12 animate-in fade-in duration-500">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { label: "Net Balance", value: "245.50 XLM", icon: Wallet, color: "from-blue-500 to-cyan-500" },
                { label: "You are owed", value: "112.00 XLM", icon: ArrowUpRight, color: "from-emerald-500 to-teal-500" },
                { label: "You owe", value: "34.50 XLM", icon: ArrowDownLeft, color: "from-rose-500 to-orange-500" }
              ].map((stat, i) => (
                <div key={i} className="bg-slate-900/40 border border-slate-800/50 p-8 rounded-3xl relative overflow-hidden group hover:border-slate-700/50 transition-colors duration-300">
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-[0.05] -mr-16 -mt-16 rounded-full group-hover:opacity-[0.1] transition-opacity duration-500`} />
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-3 bg-gradient-to-br ${stat.color} rounded-xl text-white shadow-lg`}>
                      <stat.icon size={22} />
                    </div>
                    <ChevronRight size={18} className="text-slate-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-2">{stat.label}</p>
                  <p className="text-3xl font-black text-white tracking-tighter">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">Groups</h3>
                  <button onClick={() => setActiveTab("groups")} className="text-sm font-bold text-purple-400 hover:text-purple-300 transition-colors">View All</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {groups.slice(0, 2).map(g => <GroupCard key={g.id} group={g} />)}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">Recent Expenses</h3>
                  <button onClick={() => setActiveTab("expenses")} className="text-sm font-bold text-purple-400 hover:text-purple-300 transition-colors">View All</button>
                </div>
                <div className="space-y-4 bg-slate-900/20 rounded-2xl p-2 border border-slate-800/50">
                  {expenses.map(e => <ExpenseItem key={e.id} expense={e} />)}
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === "groups" && (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in slide-in-from-bottom-4 duration-500">
              {groups.map(g => <GroupCard key={g.id} group={g} />)}
              <button 
                onClick={() => setIsGroupModalOpen(true)}
                className="bg-slate-900/20 border-2 border-dashed border-slate-800/60 p-6 rounded-2xl flex flex-col items-center justify-center text-slate-500 hover:border-purple-500/40 hover:text-purple-400 transition-all duration-300 h-full min-h-[160px]"
              >
                <Plus size={32} className="mb-2" />
                <span className="font-bold">Create New Group</span>
              </button>
           </div>
        )}

        {activeTab === "expenses" && (
           <div className="bg-slate-900/20 border border-slate-800/50 rounded-3xl overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 border-b border-slate-800/50 bg-slate-900/40 flex items-center gap-4">
                <Search className="text-slate-500" size={20} />
                <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none text-white w-full font-medium" />
              </div>
              <div className="divide-y divide-slate-800/50">
                {expenses.map(e => <ExpenseItem key={e.id} expense={e} />)}
              </div>
           </div>
        )}
      </main>

      <Modal isOpen={isGroupModalOpen} onClose={() => setIsGroupModalOpen(false)} title="Create New Group">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Group Name</label>
            <input 
              type="text" 
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="e.g. Europe Trip" 
              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500/50 p-4 rounded-xl outline-none text-white transition-all shadow-inner"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Members (Addresses, comma separated)</label>
            <textarea 
              value={newGroupMembers}
              onChange={(e) => setNewGroupMembers(e.target.value)}
              placeholder="G...A, G...B" 
              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500/50 p-4 rounded-xl outline-none text-white min-h-[100px] resize-none transition-all shadow-inner"
            />
          </div>
          <button 
            onClick={handleCreateGroup}
            disabled={isSubmitting}
            className="w-full bg-purple-600 disabled:bg-slate-700 py-4 rounded-xl font-bold text-white hover:bg-purple-500 active:scale-[0.98] transition-all shadow-lg shadow-purple-600/10"
          >
            {isSubmitting ? "Creating On-Chain..." : "Create On-Chain Group"}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} title="Add Shared Expense">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Amount (XLM)</label>
            <input 
              type="number" 
              value={newExpenseAmount}
              onChange={(e) => setNewExpenseAmount(e.target.value)}
              placeholder="0.00" 
              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500/50 p-4 rounded-xl outline-none text-white appearance-none" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Description</label>
            <input 
              type="text" 
              value={newExpenseDesc}
              onChange={(e) => setNewExpenseDesc(e.target.value)}
              placeholder="What was it for?" 
              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500/50 p-4 rounded-xl outline-none text-white" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Select Group</label>
            <select 
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 focus:border-purple-500/50 p-4 rounded-xl outline-none text-white appearance-none text-white"
            >
              <option value="">Select a group...</option>
              {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <button 
            onClick={handleAddExpense}
            disabled={isSubmitting}
            className="w-full bg-purple-600 disabled:bg-slate-700 py-4 rounded-xl font-bold text-white hover:bg-purple-500 active:scale-[0.98] transition-all shadow-lg shadow-purple-600/10"
          >
            {isSubmitting ? "Splitting On-Chain..." : "Split Expense"}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default App;
