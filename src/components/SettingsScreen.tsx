import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronLeft, 
  ArrowRightLeft, 
  Lock, 
  Languages, 
  Bell, 
  QrCode, 
  ShieldQuestion, 
  Smartphone, 
  Fingerprint, 
  Headset, 
  ShieldCheck, 
  LogOut,
  Moon,
  Sun,
  Home,
  User,
  History,
  Settings as SettingsIcon,
  ChevronRight
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface SettingsScreenProps {
  onBack: () => void;
  onLogout: () => void;
}

export default function SettingsScreen({ onBack, onLogout }: SettingsScreenProps) {
  const { profile, signOut } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleLogout = async () => {
    await signOut();
    onLogout();
  };

  const settingsGroups = [
    {
      title: "الأمان والخصوصية",
      items: [
        { id: "limits", icon: <ArrowRightLeft size={22} />, label: "حدود المعاملات" },
        { id: "password", icon: <Lock size={22} />, label: "تغيير كلمة المرور" },
        { id: "biometrics", icon: <Fingerprint size={22} />, label: "تفعيل البصمة أو Face ID", toggle: true },
        { id: "security_q", icon: <ShieldQuestion size={22} />, label: "إدارة أسئلة الأمان" },
        { id: "devices", icon: <Smartphone size={22} />, label: "إدارة الأجهزة المسجلة" },
      ]
    },
    {
      title: "التفضيلات",
      items: [
        { id: "language", icon: <Languages size={22} />, label: "تغيير اللغة", value: "عربي" },
        { id: "notifications", icon: <Bell size={22} />, label: "التنبيهات والإشعارات", toggle: true },
        { id: "qr", icon: <QrCode size={22} />, label: "رمز الدفع السريع QR" },
      ]
    },
    {
      title: "الدعم والمعلومات",
      items: [
        { id: "support", icon: <Headset size={22} />, label: "الدعم الفني" },
        { id: "privacy", icon: <ShieldCheck size={22} />, label: "سياسة الخصوصية" },
      ]
    }
  ];

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"} flex flex-col font-sans`} dir="rtl">
      {/* Header */}
      <header className={`px-6 pt-10 pb-6 flex items-center justify-between sticky top-0 z-10 ${isDarkMode ? "bg-gray-900" : "bg-white"} shadow-sm`}>
        <button 
          onClick={onBack}
          className={`p-2 rounded-xl transition-all ${isDarkMode ? "bg-gray-800 text-white" : "bg-gray-100 text-gray-600"}`}
        >
          <ChevronRight size={24} />
        </button>
        <h1 className="text-xl font-bold">الإعدادات</h1>
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2 rounded-xl transition-all ${isDarkMode ? "bg-gray-800 text-yellow-400" : "bg-gray-100 text-gray-600"}`}
        >
          {isDarkMode ? <Sun size={24} /> : <Moon size={24} />}
        </button>
      </header>

      {/* Profile Summary */}
      <div className="px-6 py-8">
        <div className={`p-6 rounded-[32px] flex items-center gap-4 ${isDarkMode ? "bg-gray-800" : "bg-white shadow-md"}`}>
          <div className="w-16 h-16 rounded-2xl bg-red-800/10 flex items-center justify-center text-red-800">
             <User size={32} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg">{profile?.name}</span>
            <span className="text-gray-500 text-sm">{profile?.email}</span>
            <span className={`text-xs mt-1 px-2 py-0.5 rounded-full inline-block w-fit ${isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600"}`}>
              {profile?.accountNumber}
            </span>
          </div>
        </div>
      </div>

      {/* Settings List */}
      <div className="px-6 pb-32 flex flex-col gap-8">
        {settingsGroups.map((group, gIdx) => (
          <div key={gIdx} className="flex flex-col gap-3">
            <h2 className="text-sm font-bold text-gray-400 px-2 uppercase tracking-wider">{group.title}</h2>
            <div className={`rounded-[32px] overflow-hidden ${isDarkMode ? "bg-gray-800" : "bg-white shadow-sm border border-gray-100"}`}>
              {group.items.map((item, iIdx) => (
                <div key={item.id}>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    className={`w-full p-5 flex items-center justify-between transition-colors ${
                      isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-50 text-gray-800"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-xl ${isDarkMode ? "bg-gray-700 text-red-400" : "bg-red-50 text-red-800"}`}>
                        {item.icon}
                      </div>
                      <span className="font-medium">{item.label}</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {item.value && (
                        <span className="text-sm text-gray-400 font-medium">{item.value}</span>
                      )}
                      {item.toggle ? (
                        <div className={`w-12 h-6 rounded-full relative p-1 transition-colors ${item.id === "notifications" ? "bg-red-800" : "bg-gray-300"}`}>
                          <div className={`w-4 h-4 rounded-full bg-white transition-all ${item.id === "notifications" ? "translate-x-6" : ""}`} />
                        </div>
                      ) : (
                        <ChevronLeft size={18} className="text-gray-300" />
                      )}
                    </div>
                  </motion.button>
                  {iIdx < group.items.length - 1 && (
                    <div className={`h-[1px] mx-5 ${isDarkMode ? "bg-gray-700" : "bg-gray-50"}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Logout Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleLogout}
          className="w-full p-5 flex items-center justify-center gap-3 rounded-[24px] bg-red-50 text-red-800 font-bold border border-red-100 mt-4"
        >
          <LogOut size={22} className="rotate-180" />
          <span>تسجيل الخروج</span>
        </motion.button>
      </div>

      {/* Bottom Navigation */}
      <div className={`fixed bottom-0 left-0 right-0 p-4 ${isDarkMode ? "bg-gray-900" : "bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"} z-20`}>
        <div className={`flex items-center justify-around max-w-md mx-auto p-2 rounded-[28px] ${isDarkMode ? "bg-gray-800" : "bg-white border border-gray-100 shadow-sm"}`}>
          <NavBtn icon={<Home size={24} />} onClick={onBack} />
          <NavBtn icon={<History size={24} />} />
          <div className="w-12 h-12 bg-red-800 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-800/30">
            <SettingsIcon size={24} />
          </div>
          <NavBtn icon={<User size={24} />} />
        </div>
      </div>
    </div>
  );
}

function NavBtn({ icon, active, onClick }: { icon: React.ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`p-3 rounded-xl transition-all ${active ? "text-red-800 bg-red-50" : "text-gray-400 hover:text-red-800 hover:bg-red-50"}`}
    >
      {icon}
    </button>
  );
}
