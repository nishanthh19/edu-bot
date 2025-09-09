import { createContext, useContext, useState, ReactNode } from "react";
import { Lesson, UserProgress, ChatSession } from "@shared/schema";

interface LearningContextType {
  currentLesson: Lesson | null;
  setCurrentLesson: (lesson: Lesson | null) => void;
  currentProgress: UserProgress | null;
  setCurrentProgress: (progress: UserProgress | null) => void;
  chatSession: ChatSession | null;
  setChatSession: (session: ChatSession | null) => void;
  chatMessages: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
}

interface ChatMessage {
  id: string;
  content: string;
  sender: "user" | "bot";
  timestamp: Date;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export function useLearning() {
  const context = useContext(LearningContext);
  if (context === undefined) {
    throw new Error("useLearning must be used within a LearningProvider");
  }
  return context;
}

interface LearningProviderProps {
  children: ReactNode;
}

export function LearningProvider({ children }: LearningProviderProps) {
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [currentProgress, setCurrentProgress] = useState<UserProgress | null>(null);
  const [chatSession, setChatSession] = useState<ChatSession | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      content: "Hi! I'm EduBot. I'm here to help you learn and answer any questions you have. What would you like to explore today?",
      sender: "bot",
      timestamp: new Date(),
    }
  ]);

  const addChatMessage = (message: ChatMessage) => {
    setChatMessages(prev => [...prev, message]);
  };

  const clearChat = () => {
    setChatMessages([
      {
        id: "welcome",
        content: "Hi! I'm EduBot. I'm here to help you learn and answer any questions you have. What would you like to explore today?",
        sender: "bot",
        timestamp: new Date(),
      }
    ]);
  };

  const value = {
    currentLesson,
    setCurrentLesson,
    currentProgress,
    setCurrentProgress,
    chatSession,
    setChatSession,
    chatMessages,
    addChatMessage,
    clearChat,
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}
