import React, { useState } from "react";
import { motion } from "motion/react";
import { Eye, EyeOff, User, Mail, Lock, ChevronRight } from "lucide-react";
import FireSDLogo from "./FireSDLogo";
import { useAuth } from "../context/AuthContext";

interface SignupScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export default function SignupScreen({ onBack, onSuccess }: SignupScreenProps) {
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError("يرجى ملء جميع الحقول");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await signUp(formData.email, formData.password, formData.name);
      onSuccess();
    } catch (err: any) {
      console.error("Signup error:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("البريد الإلكتروني مستخدم بالفعل");
      } else if (err.code === "auth/weak-password") {
        setError("كلمة المرور ضعيفة جداً");
      } else {
        setError("حدث خطأ أثناء إنشاء الحساب");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen firesd-gradient flex flex-col items-center py-12 px-6 overflow-y-auto relative">
      <div className="w-full max-w-sm flex flex-col items-center gap-8 mt-4">
        <FireSDLogo size="md" />

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full bg-white rounded-[40px] p-8 shadow-2xl flex flex-col gap-6"
        >
          <div className="flex items-center justify-between">
            <button onClick={onBack} className="text-[#800080] p-2 hover:bg-gray-100 rounded-full transition-all">
               <ChevronRight size={24} />
            </button>
            <h2 className="text-[#800080] text-2xl font-bold text-center flex-1 font-sans">إنشاء حساب جديد</h2>
          </div>

          <form onSubmit={handleSignup} className="flex flex-col gap-4">
            <div className="relative">
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                <User size={20} />
              </span>
              <input
                type="text"
                placeholder="الاسم الكامل"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-12 py-4 rounded-xl border border-gray-300 text-right text-[#800080] font-bold focus:outline-none focus:ring-2 focus:ring-firesd-magenta transition-all"
              />
            </div>

            <div className="relative">
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                <Mail size={20} />
              </span>
              <input
                type="email"
                placeholder="البريد الإلكتروني"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-12 py-4 rounded-xl border border-gray-300 text-right text-[#800080] font-bold focus:outline-none focus:ring-2 focus:ring-firesd-magenta transition-all"
              />
            </div>

            <div className="relative">
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                <Lock size={20} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="كلمة المرور"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-12 py-4 rounded-xl border border-gray-300 text-right text-[#800080] font-bold focus:outline-none focus:ring-2 focus:ring-firesd-magenta transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {error && (
              <p className="text-red-500 text-sm font-bold text-center bg-red-50 py-2 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-[#800080] hover:bg-[#6c006c] text-white rounded-xl font-bold text-xl shadow-lg transition-all active:scale-[0.98] mt-2 flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : "إنشاء الحساب"}
            </button>
          </form>
        </motion.div>

        <p className="text-white/80 text-center text-sm">
          بإنشاء حساب، أنت توافق على الشروط والأحكام الخاصة بـ FIRE SD
        </p>
      </div>
    </div>
  );
}
