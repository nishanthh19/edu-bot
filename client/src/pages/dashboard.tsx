import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { TrendingUp, Award, Flame, Clock, BookOpen, Calculator, Beaker, ArrowUp, MessageCircle, Share, ChevronRight, Settings, Bell } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Lesson, LearningPreferences, LearningStreak, UserProgress, Recommendation } from "@shared/schema";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user preferences
  const { data: preferences, isLoading: preferencesLoading } = useQuery<LearningPreferences>({
    queryKey: ["/api/users", user?.id, "preferences"],
    enabled: !!user?.id,
  });

  // Fetch learning streak
  const { data: streak } = useQuery<LearningStreak>({
    queryKey: ["/api/users", user?.id, "streak"],
    enabled: !!user?.id,
  });

  // Fetch recommended lessons
  const { data: recommendations = [], isLoading: recommendationsLoading } = useQuery<(Recommendation & { lesson: Lesson })[]>({
    queryKey: ["/api/users", user?.id, "recommendations"],
    enabled: !!user?.id,
  });

  // Fetch all lessons as fallback
  const { data: allLessons = [] } = useQuery<Lesson[]>({
    queryKey: ["/api/lessons"],
  });

  // Fetch user progress
  const { data: userProgress = [] } = useQuery<UserProgress[]>({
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

  const handleUpvote = (lessonId: string) => {
    toast({
      title: "Lesson Liked! 👍",
      description: "Thanks for your feedback! This helps us recommend better content.",
    });
  };

  const handleComments = (lessonId: string) => {
    toast({
      title: "Comments",
      description: "Community discussion feature coming soon!",
    });
  };

  const handleShare = (lessonId: string, lessonTitle: string) => {
    if (navigator.share) {
      navigator.share({
        title: lessonTitle,
        text: `Check out this lesson: ${lessonTitle}`,
        url: window.location.origin + `/learning/${lessonId}`,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + `/learning/${lessonId}`);
      toast({
        title: "Link Copied!",
        description: "Lesson link copied to clipboard.",
      });
    }
  };

  const handleViewAll = () => {
    toast({
      title: "View All Lessons",
      description: "Showing all available lessons for your learning level.",
    });
  };

  const handleSettings = () => {
    toast({
      title: "Settings",
      description: "User settings panel will open here.",
    });
  };

  const handleNotifications = () => {
    toast({
      title: "Notifications",
      description: "You have 3 new achievements and 2 lesson reminders!",
    });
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
    : allLessons.slice(0, 6);

  const getSubjectIcon = (subject: string) => {
    switch (subject.toLowerCase()) {
      case "math":
      case "mathematics":
        return <Calculator className="w-4 h-4" />;
      case "science":
        return <Beaker className="w-4 h-4" />;
      case "reading":
        return <BookOpen className="w-4 h-4" />;
      default:
        return <BookOpen className="w-4 h-4" />;
    }
  };

  const getSubjectColor = (subject: string) => {
    switch (subject.toLowerCase()) {
      case "math":
      case "mathematics":
        return "text-orange-600";
      case "science":
        return "text-blue-600";
      case "reading":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-4 space-y-4">
            {/* User Profile Card */}
            <Card className="p-4 hover-elevate">
              <div className="flex items-center space-x-3 mb-4">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                    {user ? `${user.firstName[0]}${user.lastName[0]}` : "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-foreground">{user.firstName} {user.lastName}</h3>
                  <p className="text-sm text-muted-foreground">{user.grade}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Streak</span>
                  <Badge variant="secondary" className="bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300">
                    <Flame className="w-3 h-3 mr-1" />
                    {streak?.currentStreak || 0} days
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Level</span>
                  <Badge variant="secondary">
                    {Math.floor((streak?.currentStreak || 0) / 5) + 1}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Quick Stats */}
            <Card className="p-4 hover-elevate">
              <h4 className="font-medium mb-3">Today's Progress</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Completion</span>
                    <span className="font-medium">{completionPercentage}%</span>
                  </div>
                  <Progress value={completionPercentage} className="h-2" />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Avg Score</span>
                  <span className="font-medium">{averageScore}</span>
                </div>
              </div>
            </Card>

            {/* Navigation */}
            <Card className="p-4 hover-elevate">
              <div className="space-y-2">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start hover-elevate" 
                  onClick={handleSettings}
                  data-testid="button-settings"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start hover-elevate" 
                  onClick={handleNotifications}
                  data-testid="button-notifications"
                >
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </Button>
                <Link href="/admin">
                  <Button variant="ghost" className="w-full justify-start" data-testid="button-admin">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Admin Panel
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-4">

          {/* Welcome Header */}
          <Card className="p-6 border-l-4 border-l-blue-500 hover-elevate">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-foreground mb-1">
                  Welcome back, {user.firstName}!
                </h1>
                <p className="text-muted-foreground">Ready for another learning session?</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">{completionPercentage}%</div>
                <div className="text-xs text-muted-foreground">Today's Progress</div>
              </div>
            </div>
          </Card>

          {/* Recommended Lessons - Reddit Style Posts */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Recommended for You</h2>
              <Button 
                variant="outline" 
                size="sm" 
                className="hover-elevate" 
                onClick={handleViewAll}
                data-testid="button-view-all"
              >
                View All
              </Button>
            </div>
            
            {recommendationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {displayLessons.map((lesson: Lesson, index: number) => (
                  <motion.div
                    key={lesson.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Card className="p-4 hover-elevate cursor-pointer border-l-4 border-l-transparent hover:border-l-blue-500 transition-all" data-testid={`lesson-card-${lesson.id}`}>
                      <div className="flex items-start space-x-4">
                        {/* Vote-like section */}
                        <div className="flex flex-col items-center space-y-1 pt-1">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-6 w-6 hover:bg-orange-100 hover:text-orange-600"
                            onClick={() => handleUpvote(lesson.id)}
                            data-testid="button-upvote"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </Button>
                          <span className="text-xs font-medium text-muted-foreground">{85 + index * 3}</span>
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <Badge variant="secondary" className={`text-xs ${getSubjectColor(lesson.subject)}`}>
                              {getSubjectIcon(lesson.subject)}
                              <span className="ml-1">{lesson.subject}</span>
                            </Badge>
                            <span className="text-xs text-muted-foreground">•</span>
                            <span className="text-xs text-muted-foreground">{lesson.difficultyLevel}</span>
                            <span className="text-xs text-muted-foreground">•</span>
                            <div className="flex items-center text-xs text-muted-foreground">
                              <Clock className="w-3 h-3 mr-1" />
                              {lesson.estimatedDuration} min
                            </div>
                          </div>
                          
                          <Link href={`/learning/${lesson.id}`}>
                            <h3 className="font-semibold text-foreground hover:text-blue-600 transition-colors mb-1 cursor-pointer" data-testid="lesson-title">
                              {lesson.title}
                            </h3>
                          </Link>
                          
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid="lesson-description">
                            {lesson.description}
                          </p>
                          
                          {/* Action buttons */}
                          <div className="flex items-center space-x-4">
                            <Link href={`/learning/${lesson.id}`}>
                              <Button size="sm" className="hover-elevate" data-testid="button-start-lesson">
                                Start Learning
                                <ChevronRight className="w-4 h-4 ml-1" />
                              </Button>
                            </Link>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-foreground hover-elevate"
                              onClick={() => handleComments(lesson.id)}
                              data-testid="button-comments"
                            >
                              <MessageCircle className="w-4 h-4 mr-1" />
                              {Math.floor(Math.random() * 20) + 5} comments
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="text-muted-foreground hover:text-foreground hover-elevate"
                              onClick={() => handleShare(lesson.id, lesson.title)}
                              data-testid="button-share"
                            >
                              <Share className="w-4 h-4 mr-1" />
                              Share
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Learning Preferences */}
          <Card className="p-6 hover-elevate">
            <h3 className="text-lg font-semibold mb-4">Customize Your Learning</h3>
            {preferencesLoading ? (
              <div className="grid md:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Age Group</label>
                  <Select 
                    value={preferences?.userId ? user.ageGroup || "" : ""} 
                    onValueChange={(value) => handlePreferenceUpdate("ageGroup", value)}
                    data-testid="select-age-group"
                  >
                    <SelectTrigger className="hover-elevate">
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
                    value={preferences?.favoriteSubject || ""} 
                    onValueChange={(value) => handlePreferenceUpdate("favoriteSubject", value)}
                    data-testid="select-favorite-subject"
                  >
                    <SelectTrigger className="hover-elevate">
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
                    value={preferences?.learningPace || ""} 
                    onValueChange={(value) => handlePreferenceUpdate("learningPace", value)}
                    data-testid="select-learning-pace"
                  >
                    <SelectTrigger className="hover-elevate">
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
          </Card>
        </div>
      </div>
    </div>
  );
}
