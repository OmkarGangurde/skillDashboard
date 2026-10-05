"use client";

import { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface LoadingMessagesProps {
  messages: string[];
  interval?: number;
}

export function LoadingMessages({ messages, interval = 3000 }: LoadingMessagesProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, interval);

    return () => clearInterval(timer);
  }, [messages, interval]);

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-6 text-center">
      <div className="relative">
        <div className="absolute inset-0 blur-xl bg-purple-500/20 rounded-full animate-pulse" />
        <div className="relative flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-xl shadow-purple-500/20">
          <Sparkles className="w-8 h-8 text-white animate-pulse" />
        </div>
      </div>
      
      <div className="h-8 relative w-full overflow-hidden flex justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={currentIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-lg font-medium text-foreground absolute"
          >
            {messages[currentIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
      
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Please do not close this window</span>
      </div>
    </div>
  );
}
