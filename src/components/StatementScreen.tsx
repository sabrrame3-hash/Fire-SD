import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronRight, 
  Search, 
  Filter, 
  Download, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard,
  Phone,
  CircleDollarSign,
  Calendar,
  AlertCircle,
  FileText
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { db } from "../lib/firebase";
import { collection, query, where, orderBy, getDocs, Timestamp } from "firebase/firestore";

interface Transaction {
  id: string;
  type: "transfer" | "payment";
  category: string;
  provider?: string;
  beneficiaryName?: string;
  amount: number;
  timestamp: Timestamp;
  status: "success" | "pending" | "failed";
  accountNumber?: string;
}

interface StatementScreenProps {
  onBack: () => void;
}

export default function StatementScreen({ onBack }: StatementScreenProps) {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // Fetch Transfers (where user is sender)
        const transfersQ = query(
          collection(db, "transfers"),
          where("senderId", "==", user.uid),
          orderBy("timestamp", "desc")
        );
        const transfersSnap = await getDocs(transfersQ);
        const transList: Transaction[] = transfersSnap.docs.map(doc => ({
          id: doc.id,
          type: "transfer",
          category: doc.data().bankName ? "تحويل بنكي" : "تحويل فاير",
          beneficiaryName: doc.data().beneficiaryName,
          amount: doc.data().amount,
          timestamp: doc.data().timestamp as Timestamp,
          status: "success",
          accountNumber: doc.data().receiverAccountNumber
        }));

        // Fetch Payments
        const paymentsQ = query(
          collection(db, "payments"),
          where("userId", "==", user.uid),
          orderBy("timestamp", "desc")
        );
        const paymentsSnap = await getDocs(paymentsQ);
        const payList: Transaction[] = paymentsSnap.docs.map(doc => ({
          id: doc.id,
          type: "payment",
          category: doc.data().category,
          provider: doc.data().provider,
          amount: doc.data().amount,
          timestamp: doc.data().timestamp as Timestamp,
          status: "success"
        }));

        // Combine and sort
        const combined = [...transList, ...payList].sort((a, b) => 
          b.timestamp.toMillis() - a.timestamp.toMillis()
        );
        
        setTransactions(combined);
      } catch (err) {
        console.error("Error fetching transactions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [user]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const searchStr = `${tx.category} ${tx.provider || ""} ${tx.beneficiaryName || ""} ${tx.amount}`.toLowerCase();
      return searchStr.includes(searchTerm.toLowerCase());
    });
  }, [transactions, searchTerm]);

  const formatDate = (ts: Timestamp) => {
    const date = ts.toDate();
    return date.toLocaleDateString('ar-SD', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (ts: Timestamp) => {
    const date = ts.toDate();
    return date.toLocaleTimeString('ar-SD', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans" dir="rtl">
      {/* Header */}
      <header className="px-6 pt-10 pb-6 bg-white sticky top-0 z-10 shadow-sm border-b border-gray-100 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="p-2 bg-gray-100 rounded-xl text-gray-600"
        >
          <ChevronRight size={24} />
        </button>
        <h1 className="text-xl font-bold text-red-900 font-sans">كشف الحساب</h1>
        <button 
          onClick={() => {}}
          className="p-2 bg-red-50 text-red-800 rounded-xl"
        >
          <Download size={20} />
        </button>
      </header>

      {/* Summary Section */}
      <div className="p-6">
        <div className="bg-red-900 rounded-[32px] p-6 text-white shadow-xl shadow-red-900/20 relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col gap-4">
             <div className="flex items-center justify-between opacity-80">
                <span className="text-sm font-medium">الرصيد الحالي</span>
                <span className="text-xs">{profile?.accountNumber}</span>
             </div>
             <div className="text-3xl font-bold">
               {(profile?.balance || 0).toLocaleString()} <span className="text-lg opacity-80">SDG</span>
             </div>
             <div className="flex items-center gap-2 text-xs opacity-70">
                <Calendar size={14} />
                <span>آخر تحديث: {new Date().toLocaleDateString('ar-SD')}</span>
             </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="px-6 py-2 flex flex-col gap-4">
        <div className="flex gap-2">
            <div className="flex-1 relative">
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Search size={18} />
                </span>
                <input 
                  type="text"
                  placeholder="ابحث عن عملية..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 pr-10 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-red-900/10"
                />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`p-3 rounded-2xl transition-all ${showFilters ? "bg-red-900 text-white" : "bg-gray-100 text-gray-600"}`}
            >
              <Filter size={18} />
            </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="flex-1 px-6 py-4 flex flex-col gap-6 overflow-y-auto pb-32">
        <AnimatePresence mode="popLayout">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-40">
               <div className="w-10 h-10 border-4 border-red-900 border-t-transparent rounded-full animate-spin" />
               <span className="font-bold">جاري تحميل العمليات...</span>
            </div>
          ) : filteredTransactions.length > 0 ? (
            filteredTransactions.map((tx, idx) => (
              <motion.div 
                key={tx.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex flex-col gap-2"
              >
                {/* Date Header (only if different from previous) */}
                {(idx === 0 || formatDate(tx.timestamp) !== formatDate(filteredTransactions[idx-1].timestamp)) && (
                   <div className="text-xs font-bold text-gray-400 mt-2  pb-2 border-b border-gray-50 uppercase">
                     {formatDate(tx.timestamp)}
                   </div>
                )}
                
                <div className="flex items-center justify-between group py-1">
                   <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        tx.type === 'transfer' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-800'
                      }`}>
                         {tx.type === 'transfer' ? <ArrowUpRight size={22} /> : <FileText size={22} />}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{tx.category}</span>
                        <span className="text-xs text-gray-400">{tx.provider || tx.beneficiaryName || "عملية مالية"}</span>
                      </div>
                   </div>
                   <div className="flex flex-col items-end">
                      <span className={`font-bold text-lg ${tx.type === 'transfer' ? 'text-blue-600' : 'text-red-800'}`}>
                        {tx.type === 'transfer' ? '-' : '-'}{tx.amount.toLocaleString()} <span className="text-xs">ج.س</span>
                      </span>
                      <span className="text-[10px] text-gray-400">{formatTime(tx.timestamp)}</span>
                   </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-gray-400">
               <AlertCircle size={48} className="opacity-20" />
               <span className="font-bold">لا توجد عمليات تطابق البحث</span>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
