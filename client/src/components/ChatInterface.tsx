import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Lightbulb } from "lucide-react";
import { useLearning } from "@/contexts/LearningContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { motion, AnimatePresence } from "framer-motion";

interface ChatInterfaceProps {
  lessonId: string;
}

export default function ChatInterface({ lessonId }: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState("");
  const { chatMessages, addChatMessage } = useLearning();
  const { user } = useAuth();
  const { toast } = useToast();

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", {
        message,
        userId: user?.id,
        lessonId,
      });
      return response.json();
    },
    onSuccess: (data) => {
      // Add bot response to chat
      addChatMessage({
        id: Date.now().toString() + "-bot",
        content: data.response,
        sender: "bot",
        timestamp: new Date(),
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      sender: "user" as const,
      timestamp: new Date(),
    };

    // Add user message to chat
    addChatMessage(userMessage);
    
    // Send to AI
    chatMutation.mutate(inputValue.trim());
    
    // Clear input
    setInputValue("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="bg-card rounded-2xl shadow-lg border border-border flex flex-col h-96" data-testid="chat-interface">
      {/* Chat Header */}
      <div className="p-4 border-b border-border flex items-center space-x-3">
        <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">EduBot</h3>
          <p className="text-xs text-muted-foreground">Your Learning Assistant</p>
        </div>
      </div>

      {/* Chat Messages */}
      <ScrollArea className="flex-1 p-4" data-testid="chat-messages">
        <AnimatePresence>
          <div className="space-y-4">
            {chatMessages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className={`flex items-start space-x-3 ${
                  message.sender === "user" ? "justify-end" : ""
                }`}
                data-testid={`message-${message.sender}`}
              >
                {message.sender === "bot" && (
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-xs font-bold">
                      AI
                    </AvatarFallback>
                  </Avatar>
                )}
                
                <div
                  className={`p-3 max-w-xs text-white rounded-2xl ${
                    message.sender === "bot"
                      ? "chat-bubble-bot"
                      : "chat-bubble-user"
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                </div>

                {message.sender === "user" && (
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarFallback className="bg-chart-2 text-white text-xs font-bold">
                      {user ? `${user.firstName[0]}${user.lastName[0]}` : "U"}
                    </AvatarFallback>
                  </Avatar>
                )}
              </motion.div>
            ))}
            
            {/* Loading indicator */}
            {chatMutation.isPending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start space-x-3"
              >
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white text-xs font-bold">
                    AI
                  </AvatarFallback>
                </Avatar>
                <div className="chat-bubble-bot p-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </AnimatePresence>
      </ScrollArea>

      {/* Chat Input */}
      <div className="p-4 border-t border-border">
        <div className="flex space-x-2">
          <Input
            type="text"
            placeholder="Type your answer or question..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
            disabled={chatMutation.isPending}
            data-testid="input-chat-message"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || chatMutation.isPending}
            size="icon"
            className="hover-elevate"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
