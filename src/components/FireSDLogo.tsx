import { motion } from "motion/react";
import { Flame } from "lucide-react";

interface FireSDLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function FireSDLogo({ className = "", size = "md" }: FireSDLogoProps) {
  const sizes = {
    sm: "scale-50",
    md: "scale-100",
    lg: "scale-150",
  };

  return (
    <div className={`flex items-center gap-2 ${sizes[size]} ${className}`} dir="rtl">
      <div className="relative flex items-center justify-center">
        <motion.div
           animate={{ 
             scale: [1, 1.1, 1],
             rotate: [0, 5, -5, 0]
           }}
           transition={{ 
             repeat: Infinity,
             duration: 2,
             ease: "easeInOut"
           }}
           className="bg-white p-2 rounded-2xl shadow-lg relative z-10"
        >
          <Flame size={32} className="text-red-600 fill-red-600" />
        </motion.div>
        <div className="absolute inset-0 bg-red-400 blur-xl opacity-40 animate-pulse" />
      </div>

      <div className="flex flex-col items-start leading-none">
        <span className="text-white font-black text-3xl tracking-tighter" style={{ fontFamily: '"IBM Plex Sans Arabic", sans-serif' }}>
          FIRE SD
        </span>
        <span className="text-white/80 font-bold text-lg" style={{ fontFamily: '"IBM Plex Sans Arabic", sans-serif' }}>
          فاير
        </span>
      </div>
    </div>
  );
}
