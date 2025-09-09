import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, X, Volume2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLearning } from "@/contexts/LearningContext";
import { useToast } from "@/hooks/use-toast";
import ChatInterface from "@/components/ChatInterface";
import VoiceControls from "@/components/VoiceControls";
import { apiRequest } from "@/lib/queryClient";

export default function LearningSession() {
  const { lessonId } = useParams();
  const { user } = useAuth();
  const { currentLesson, setCurrentLesson } = useLearning();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  // Fetch lesson data
  const { data: lesson, isLoading: lessonLoading } = useQuery({
    queryKey: ["/api/lessons", lessonId],
    enabled: !!lessonId,
  });

  // Fetch or create user progress
  const { data: progress } = useQuery({
    queryKey: ["/api/users", user?.id, "progress", lessonId],
    enabled: !!user?.id && !!lessonId,
  });

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (progressData: any) => {
      const response = await apiRequest("POST", `/api/users/${user?.id}/progress`, progressData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "progress"] });
    },
  });

  useEffect(() => {
    if (lesson) {
      setCurrentLesson(lesson);
    }
  }, [lesson, setCurrentLesson]);

  const handleStepComplete = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Complete the lesson
      if (user && lessonId) {
        updateProgressMutation.mutate({
          lessonId: lessonId,
          status: "completed",
          score: 95, // Mock score
          timeSpent: 15, // Mock time
          completedAt: new Date().toISOString(),
        });
        toast({
          title: "Lesson Complete! 🎉",
          description: "Great job! You've successfully completed this lesson.",
        });
      }
    }
  };

  const handleTextToSpeech = async (text: string) => {
    try {
      // Use Web Speech API for text-to-speech
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8;
        utterance.pitch = 1.1;
        utterance.volume = 0.8;
        
        // Use a child-friendly voice if available
        const voices = speechSynthesis.getVoices();
        const childVoice = voices.find(voice => 
          voice.name.includes('Female') || 
          voice.name.includes('Zira') ||
          voice.name.includes('Anna')
        );
        if (childVoice) {
          utterance.voice = childVoice;
        }
        
        speechSynthesis.speak(utterance);
      } else {
        // Fallback to API call
        await apiRequest("POST", "/api/tts", { text });
        toast({
          title: "Text-to-Speech",
          description: "Audio playback would start here in a full implementation.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to play audio. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (lessonLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Lesson not found</h2>
          <p className="text-muted-foreground mb-4">The lesson you're looking for doesn't exist.</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const progressPercentage = (currentStep / totalSteps) * 100;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-secondary">
      <div className="max-w-6xl mx-auto">
        {/* Learning Session Header */}
        <Card className="mb-8 hover-elevate">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link href="/dashboard">
                  <Button variant="ghost" size="icon" className="hover-elevate" data-testid="button-back">
                    <ArrowLeft className="w-6 h-6" />
                  </Button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{lesson.title}</h1>
                  <p className="text-muted-foreground">{lesson.subject} • {lesson.difficultyLevel}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="bg-primary/10 px-4 py-2 rounded-xl">
                  <span className="text-sm font-medium text-primary">
                    Step {currentStep} of {totalSteps}
                  </span>
                </div>
                <Link href="/dashboard">
                  <Button variant="ghost" size="icon" className="hover-elevate" data-testid="button-close">
                    <X className="w-6 h-6" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="mt-4">
              <Progress value={progressPercentage} className="w-full" />
            </div>
          </CardHeader>
        </Card>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Learning Content Area */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="hover-elevate">
              <CardContent className="p-8">
                <div className="min-h-96 flex flex-col items-center justify-center">
                  {/* Interactive lesson content */}
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-4">
                      {lesson.subject === "Math" && "🍕 Pizza Fractions!"}
                      {lesson.subject === "Science" && "🚀 Mars Adventure!"}
                      {lesson.subject === "Reading" && "✨ Magical Story Time!"}
                    </h2>
                    <p className="text-lg text-muted-foreground mb-6">
                      {lesson.description}
                    </p>
                    
                    {/* Mock interactive content based on lesson type */}
                    {lesson.subject === "Math" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                          <div className="bg-chart-4/20 rounded-xl p-6 text-center hover-elevate cursor-pointer">
                            <div className="text-4xl mb-2">🍕</div>
                            <p className="font-semibold">1/4</p>
                          </div>
                          <div className="bg-chart-4/20 rounded-xl p-6 text-center hover-elevate cursor-pointer">
                            <div className="text-4xl mb-2">🍕🍕</div>
                            <p className="font-semibold">2/4</p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Click on the pizza slices to learn about fractions!
                        </p>
                      </div>
                    )}
                    
                    {lesson.subject === "Science" && (
                      <div className="space-y-4">
                        <div className="bg-gradient-to-br from-red-400 to-orange-500 rounded-full w-32 h-32 mx-auto flex items-center justify-center text-white text-4xl floating-animation">
                          🪐
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Mars is the fourth planet from the Sun!
                        </p>
                      </div>
                    )}
                    
                    {lesson.subject === "Reading" && (
                      <div className="space-y-4">
                        <div className="bg-chart-2/20 rounded-xl p-8">
                          <p className="text-lg italic">
                            "Once upon a time, in a magical forest filled with talking animals..."
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Listen to the story and answer questions along the way!
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <Button 
                    onClick={handleStepComplete}
                    className="bg-primary text-primary-foreground hover-elevate"
                    data-testid="button-continue"
                  >
                    {currentStep < totalSteps ? "Continue" : "Complete Lesson"}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Voice Controls */}
            <VoiceControls 
              onTextToSpeech={() => handleTextToSpeech(lesson.description)}
              lessonId={lesson.id}
            />
          </div>

          {/* AI Chat Interface */}
          <div className="lg:col-span-1">
            <ChatInterface lessonId={lesson.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
