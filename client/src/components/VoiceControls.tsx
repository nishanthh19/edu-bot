import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, Volume2, Square, MicOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLearning } from "@/contexts/LearningContext";
import { motion, AnimatePresence } from "framer-motion";

interface VoiceControlsProps {
  onTextToSpeech: () => void;
  lessonId: string;
}

export default function VoiceControls({ onTextToSpeech, lessonId }: VoiceControlsProps) {
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const { addChatMessage } = useLearning();
  const { toast } = useToast();
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: "Speech Recognition Not Supported",
        description: "Your browser doesn't support speech recognition. Please try typing instead.",
        variant: "destructive",
      });
      return;
    }

    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setIsRecording(true);
        toast({
          title: "Listening...",
          description: "Speak now! I'm listening to your answer.",
        });
      };

      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setTranscript(finalTranscript || interimTranscript);

        if (finalTranscript) {
          // Add the speech as a chat message
          addChatMessage({
            id: Date.now().toString(),
            content: finalTranscript,
            sender: "user",
            timestamp: new Date(),
          });

          setTranscript("");
          toast({
            title: "Message Received!",
            description: "I heard what you said. Let me respond to that.",
          });
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        setIsRecording(false);
        toast({
          title: "Speech Recognition Error",
          description: "Sorry, I couldn't hear you clearly. Please try again or type your message.",
          variant: "destructive",
        });
      };

      recognition.onend = () => {
        setIsListening(false);
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start speech recognition. Please try again.",
        variant: "destructive",
      });
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setIsRecording(false);
    setTranscript("");
  };

  return (
    <Card className="hover-elevate" data-testid="voice-controls">
      <CardContent className="p-6">
        <div className="flex items-center justify-center space-x-6">
          <div className="flex flex-col items-center space-y-2">
            <Button
              onClick={isListening ? stopSpeechRecognition : startSpeechRecognition}
              variant={isListening ? "destructive" : "default"}
              size="lg"
              className={`relative overflow-hidden ${
                isListening 
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" 
                  : "bg-chart-2 text-white hover:bg-chart-2/90"
              }`}
              data-testid="button-speech-recognition"
            >
              <AnimatePresence mode="wait">
                {isListening ? (
                  <motion.div
                    key="stop"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex items-center space-x-2"
                  >
                    <Square className="w-5 h-5" />
                    <span>Stop Listening</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="start"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex items-center space-x-2"
                  >
                    <Mic className="w-5 h-5" />
                    <span>Speak to EduBot</span>
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Recording animation */}
              {isRecording && (
                <motion.div
                  className="absolute inset-0 bg-white/20 rounded-lg"
                  animate={{
                    opacity: [0.3, 0.7, 0.3],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              )}
            </Button>
            
            <span className="text-xs text-muted-foreground text-center">
              {isListening ? "Listening..." : "Voice Input"}
            </span>
          </div>

          <div className="w-px h-12 bg-border" />

          <div className="flex flex-col items-center space-y-2">
            <Button
              onClick={onTextToSpeech}
              variant="default"
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-text-to-speech"
            >
              <Volume2 className="w-5 h-5 mr-2" />
              <span>Listen</span>
            </Button>
            
            <span className="text-xs text-muted-foreground text-center">
              Audio Output
            </span>
          </div>
        </div>

        {/* Live transcript display */}
        <AnimatePresence>
          {transcript && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-3 bg-muted rounded-lg border"
            >
              <p className="text-sm text-muted-foreground mb-1">What I'm hearing:</p>
              <p className="text-foreground italic">"{transcript}"</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status indicator */}
        <div className="flex items-center justify-center mt-4 space-x-2">
          <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-chart-2 animate-pulse' : 'bg-muted'}`} />
          <span className="text-xs text-muted-foreground">
            {isListening ? "Microphone active" : "Ready to listen"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
