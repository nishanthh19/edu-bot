import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { TrendingUp, Award, Flame, Clock } from "lucide-react";
import ContentCard from "@/components/ContentCard";
import ProgressChart from "@/components/ProgressChart";
import { apiRequest } from "@/lib/queryClient";
import { Lesson, LearningPreferences, LearningStreak } from "@shared/schema";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user preferences
  const { data: preferences, isLoading: preferencesLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "preferences"],
    enabled: !!user?.id,
  });

  // Fetch learning streak
  const { data: streak } = useQuery({
    queryKey: ["/api/users", user?.id, "streak"],
    enabled: !!user?.id,
  });

  // Fetch recommended lessons
  const { data: recommendations = [], isLoading: recommendationsLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "recommendations"],
    enabled: !!user?.id,
  });

  // Fetch all lessons as fallback
  const { data: allLessons = [] } = useQuery({
    queryKey: ["/api/lessons"],
  });

  // Fetch user progress
  const { data: userProgress = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "progress"],
    enabled: !!user?.id,
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates: Partial<LearningPreferences>) => {
      const response = await apiRequest("PUT", `/api/users/${user?.id}/preferences`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "preferences"] });
      toast({
        title: "Preferences Updated",
        description: "Your learning preferences have been saved successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please sign in</h2>
          <p className="text-muted-foreground">You need to be signed in to access your dashboard.</p>
        </div>
      </div>
    );
  }

  const handlePreferenceUpdate = (field: string, value: string) => {
    updatePreferencesMutation.mutate({ [field]: value });
  };

  // Calculate progress metrics
  const completedLessons = userProgress.filter(p => p.status === "completed").length;
  const totalLessons = userProgress.length || 1;
  const completionPercentage = Math.round((completedLessons / totalLessons) * 100);
  const averageScore = userProgress.length > 0 
    ? Math.round(userProgress.reduce((sum, p) => sum + (p.score || 0), 0) / userProgress.length * 10) / 10
    : 0;

  // Use recommendations if available, otherwise show general lessons
  const displayLessons = recommendations.length > 0 
    ? recommendations.map(r => r.lesson).filter(Boolean)
    : allLessons.slice(0, 3);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                Welcome back, {user.firstName}! 👋
              </h1>
              <p className="text-xl text-muted-foreground">Ready for another amazing learning adventure?</p>
            </div>
            
            <div className="mt-6 md:mt-0 flex items-center space-x-4">
              <Badge variant="secondary" className="bg-chart-2/10 text-chart-2 border-chart-2/20">
                🔥 {streak?.currentStreak || 0}-day streak!
              </Badge>
              <Badge variant="secondary" className="bg-chart-4/10 text-chart-4 border-chart-4/20">
                ⭐ Level {Math.floor((streak?.currentStreak || 0) / 5) + 1}
              </Badge>
            </div>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completionPercentage}%</div>
              <p className="text-xs text-muted-foreground">
                {completedLessons} of {totalLessons} lessons completed
              </p>
              <ProgressChart percentage={completionPercentage} />
            </CardContent>
          </Card>
          
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageScore}</div>
              <p className="text-xs text-muted-foreground">
                Keep up the great work!
              </p>
            </CardContent>
          </Card>
          
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Learning Streak</CardTitle>
              <Flame className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{streak?.currentStreak || 0}</div>
              <p className="text-xs text-muted-foreground">
                Days in a row!
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Personalized Recommendations */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">Recommended for You</h2>
            <Button variant="outline" className="hover-elevate" data-testid="button-view-all">
              View All
            </Button>
          </div>
          
          {recommendationsLoading ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {displayLessons.map((lesson: Lesson) => (
                <ContentCard key={lesson.id} lesson={lesson} />
              ))}
            </div>
          )}
        </div>

        {/* Learning Preferences */}
        <Card className="hover-elevate">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Learning Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            {preferencesLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Age Group</label>
                  <Select 
                    defaultValue={preferences?.userId ? user.ageGroup || "" : ""} 
                    onValueChange={(value) => handlePreferenceUpdate("ageGroup", value)}
                    data-testid="select-age-group"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select age group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="6-8">6-8 years</SelectItem>
                      <SelectItem value="9-11">9-11 years</SelectItem>
                      <SelectItem value="12-14">12-14 years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Favorite Subject</label>
                  <Select 
                    defaultValue={preferences?.favoriteSubject || ""} 
                    onValueChange={(value) => handlePreferenceUpdate("favoriteSubject", value)}
                    data-testid="select-favorite-subject"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Math">Mathematics</SelectItem>
                      <SelectItem value="Science">Science</SelectItem>
                      <SelectItem value="Reading">Reading</SelectItem>
                      <SelectItem value="History">History</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Learning Pace</label>
                  <Select 
                    defaultValue={preferences?.learningPace || ""} 
                    onValueChange={(value) => handlePreferenceUpdate("learningPace", value)}
                    data-testid="select-learning-pace"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select pace" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="slow">Slow & Steady</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="fast">Fast Track</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
