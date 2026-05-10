import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Radio, Phone, CreditCard, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, addDoc, serverTimestamp, doc, updateDoc } from "firebase/firestore";

interface TelecomScreenProps {
  onBack: () => void;
}

type Step = "select" | "form" | "success";

export default function TelecomScreen({ onBack }: TelecomScreenProps) {
  const { user, profile } = useAuth();
  const [step, setStep] = useState<Step>("select");
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleProviderSelect = (name: string) => {
    setSelectedProvider(name);
    setStep("form");
  };

  const handlePayment = async () => {
    if (!user || !profile || !selectedProvider) return;
    
    const payAmount = parseFloat(amount);
    if (isNaN(payAmount) || payAmount <= 0) {
      setErrorMessage("أدخل مبلغ صحيح");
      return;
    }

    if (payAmount > profile.balance) {
      setErrorMessage("الرصيد غير كافٍ");
      return;
    }

    if (!phoneNumber || phoneNumber.length < 9) {
      setErrorMessage("رقم الهاتف غير صحيح");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      // 1. Record the payment
      await addDoc(collection(db, "payments"), {
        userId: user.uid,
        category: "اتصالات",
        provider: selectedProvider,
        amount: payAmount,
        billNumber: phoneNumber,
        timestamp: serverTimestamp(),
      });

      // 2. Update user balance
      const newBalance = profile.balance - payAmount;
      await updateDoc(doc(db, "users", user.uid), {
        balance: newBalance
      });

      setStep("success");
    } catch (err) {
      console.error("Payment error:", err);
      handleFirestoreError(err, OperationType.WRITE, "payments");
      setErrorMessage("حدث خطأ أثناء عملية الدفع");
    } finally {
      setIsLoading(false);
    }
  };

  if (step === "success") {
    return (
      <div className="min-h-screen bg-[#4b0082] flex flex-col items-center justify-center p-8 text-white text-center">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-white rounded-full p-4 mb-6"
        >
          <CheckCircle2 size={72} className="text-[#4b0082]" />
        </motion.div>
        <h2 className="text-3xl font-bold mb-4">تمت العملية بنجاح</h2>
        <p className="text-white/80 mb-10 text-lg">
          تم دفع مبلغ {amount} SDG بنجاح لشركة {selectedProvider}
        </p>
        <button 
          onClick={onBack}
          className="w-full max-w-xs py-4 bg-white text-[#4b0082] rounded-full font-bold text-xl shadow-lg"
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#4b0082] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-10 pb-6 relative">
         <button 
          onClick={step === "form" ? () => setStep("select") : onBack}
          className="p-2 bg-purple-900/30 rounded-lg hover:bg-purple-900/50 transition-all text-white border border-white/20"
        >
          <ChevronLeft size={24} className="rotate-180" />
        </button>
        
        <div className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
           <span className="text-white font-bold text-xl">
             {step === "form" ? selectedProvider : "شركات الاتصالات"}
           </span>
           <Radio className="text-white" size={24} />
        </div>

        <div className="w-10 h-10" />
      </header>

      {/* Content */}
      <div className="flex-1 bg-white rounded-t-[45px] mt-4 p-8">
        <AnimatePresence mode="wait">
          {step === "select" ? (
            <motion.div 
              key="select"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-3 gap-6"
            >
              <TelecomGridItem 
                name="شركة إم تي إن" 
                bgColor="#ffcc00"
                onClick={() => handleProviderSelect("MTN")}
                logo={
                  <div className="flex flex-col items-center">
                    <div className="border-[3px] border-black rounded-full px-3 py-1 font-black text-black text-lg scale-110">MTN</div>
                  </div>
                }
              />
              <TelecomGridItem 
                name="شركة سوداني" 
                bgColor="white"
                onClick={() => handleProviderSelect("Sudani")}
                logo={
                  <div className="flex flex-col items-center gap-1">
                    <div className="grid grid-cols-2 gap-1 mb-1">
                      <div className="w-3.5 h-3.5 bg-[#1a0066] rounded-sm transform rotate-12" />
                      <div className="w-3.5 h-3.5 bg-[#1a0066] rounded-sm transform -rotate-6" />
                      <div className="w-3.5 h-3.5 bg-[#1a0066] rounded-sm transform -rotate-12" />
                      <div className="w-3.5 h-3.5 bg-[#1a0066] rounded-sm transform rotate-6" />
                    </div>
                    <span className="text-[#1a0066] font-black text-base tracking-tighter">sudani</span>
                  </div>
                }
              />
              <TelecomGridItem 
                name="شركة زين" 
                bgColor="white"
                onClick={() => handleProviderSelect("Zain")}
                logo={
                  <div className="flex flex-col items-center relative">
                    <div className="w-14 h-14 relative flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-cyan-400 fill-none stroke-current stroke-[3]">
                        <circle cx="50" cy="50" r="45" strokeDasharray="5 5" />
                        <path d="M50 15 C75 15 85 40 50 85" strokeWidth="6" strokeLinecap="round" />
                      </svg>
                    </div>
                    <span className="text-cyan-800 font-black text-sm absolute -bottom-1">zain</span>
                  </div>
                }
              />
            </motion.div>
          ) : (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col gap-4">
                <div className="relative">
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <Phone size={20} />
                  </span>
                  <input 
                    type="tel"
                    placeholder="رقم الهاتف"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-12 py-5 rounded-2xl border border-gray-200 text-right text-lg font-bold focus:outline-none focus:ring-2 focus:ring-[#4b0082]/20"
                  />
                </div>

                <div className="relative">
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <CreditCard size={20} />
                  </span>
                  <input 
                    type="number"
                    placeholder="المبلغ"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-12 py-5 rounded-2xl border border-gray-200 text-right text-lg font-bold focus:outline-none focus:ring-2 focus:ring-[#4b0082]/20"
                  />
                </div>
              </div>

              {errorMessage && (
                <div className="flex items-center gap-2 text-red-500 bg-red-50 p-4 rounded-xl border border-red-100">
                  <AlertCircle size={20} />
                  <span className="text-sm font-bold">{errorMessage}</span>
                </div>
              )}

              <button 
                onClick={handlePayment}
                disabled={isLoading}
                className="w-full py-5 bg-[#4b0082] text-white rounded-2xl font-bold text-xl shadow-lg active:scale-95 transition-all flex items-center justify-center"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : "تأكيد الدفع"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TelecomGridItem({ name, logo, bgColor = "transparent", onClick }: { name: string; logo: React.ReactNode; bgColor?: string; onClick: () => void }) {
  return (
    <motion.button 
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex flex-col items-center gap-3 group"
    >
      <div 
        className="w-20 h-20 rounded-xl flex items-center justify-center shadow-md border border-gray-100 transition-all group-hover:shadow-lg overflow-hidden"
        style={{ backgroundColor: bgColor }}
      >
        {logo}
      </div>
      <span className="text-[#800080] text-xs font-bold text-center leading-tight">
        {name}
      </span>
    </motion.button>
  );
}

