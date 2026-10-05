"use client";

import { useEffect, useState, useMemo } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type LoadingCategory = "tasks" | "domain" | "projects";

interface LoadingMessagesProps {
  category: LoadingCategory;
  interval?: number;
}

const MESSAGE_POOLS: Record<LoadingCategory, string[]> = {
  tasks: [
    "Analyzing your recent progress...",
    "Your AI Coach is personalizing your plan...",
    "Selecting the highest-impact tasks for today...",
    "Optimizing for maximum skill retention...",
    "Reviewing your weak points...",
    "Calculating the perfect difficulty curve...",
    "Balancing active recall and deliberate practice...",
    "Structuring your learning blocks...",
    "Aligning tasks with your ultimate goals...",
    "Scanning your mastery tree for bottlenecks...",
    "Preparing your focus session...",
    "Drafting your optimal daily schedule...",
    "Identifying quick wins for today...",
    "Calibrating your cognitive load...",
    "Setting up your momentum for the day...",
    "Consulting the science of learning...",
    "Filtering out the noise...",
    "Curating the best exercises...",
    "Almost ready to dive in...",
    "Putting the final touches on your plan..."
  ],
  domain: [
    "Structuring curriculum architecture...",
    "Your AI Coach is gathering top-tier learning resources...",
    "Designing a step-by-step master roadmap...",
    "Calibrating the difficulty curve for a smooth journey...",
    "Breaking down complex topics into bite-sized nodes...",
    "Mapping dependencies between core skills...",
    "Injecting industry best practices...",
    "Consulting expert mental models...",
    "Aligning the roadmap with real-world applications...",
    "Formulating a progressive learning path...",
    "Identifying critical foundational concepts...",
    "Building a web of interconnected knowledge...",
    "Drafting your path from beginner to master...",
    "Ensuring a comprehensive skill coverage...",
    "Tailoring the curriculum to modern standards...",
    "Assembling your personalized academy...",
    "Creating a bulletproof learning strategy...",
    "Connecting the dots between sub-skills...",
    "Preparing the ultimate guide for your goal...",
    "Finalizing your mastery plan..."
  ],
  projects: [
    "Reviewing your mastered skills...",
    "Brainstorming highly practical applications...",
    "Designing hands-on deliverables...",
    "Structuring your weekly project scope...",
    "Searching for real-world scenarios...",
    "Crafting challenges to test your knowledge...",
    "Blending your skills into a cohesive project...",
    "Ensuring the project hits the 'Goldilocks' zone of difficulty...",
    "Developing a portfolio-worthy concept...",
    "Simulating professional requirements...",
    "Defining clear, actionable milestones...",
    "Focusing on synthesis and application...",
    "Pushing you out of your comfort zone...",
    "Preparing a capstone-level challenge...",
    "Integrating multiple domains into one objective...",
    "Setting up a realistic timeline...",
    "Validating project constraints...",
    "Generating creative briefs...",
    "Almost ready to reveal your mission...",
    "Finalizing your weekly challenge..."
  ]
};

// Helper to shuffle an array
function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function LoadingMessages({ category, interval = 3000 }: LoadingMessagesProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Pick a random subset of 10 messages from the pool to avoid repeating quickly
  const currentMessages = useMemo(() => {
    const pool = MESSAGE_POOLS[category] || MESSAGE_POOLS.tasks;
    return shuffle(pool).slice(0, 10);
  }, [category]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % currentMessages.length);
    }, interval);

    return () => clearInterval(timer);
  }, [currentMessages.length, interval]);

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
            className="text-lg font-medium text-foreground absolute w-full px-4"
          >
            {currentMessages[currentIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
      
      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Please do not close this window</span>
      </div>
    </div>
  );
}
