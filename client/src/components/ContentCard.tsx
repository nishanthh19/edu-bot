import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen, Beaker, Calculator } from "lucide-react";
import { Lesson } from "@shared/schema";
import { motion } from "framer-motion";

interface ContentCardProps {
  lesson: Lesson;
  index?: number;
}

export default function ContentCard({ lesson, index = 0 }: ContentCardProps) {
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
        return "bg-primary/10 text-primary border-primary/20";
      case "science":
        return "bg-accent/10 text-accent border-accent/20";
      case "reading":
        return "bg-chart-2/10 text-chart-2 border-chart-2/20";
      default:
        return "bg-muted/10 text-muted-foreground border-muted/20";
    }
  };

  const getPlaceholderImage = (subject: string) => {
    const colors = {
      math: "from-primary/20 to-primary/40",
      science: "from-accent/20 to-accent/40", 
      reading: "from-chart-2/20 to-chart-2/40",
    };
    
    const icons = {
      math: "🔢",
      science: "🚀", 
      reading: "📚",
    };

    const subjectKey = subject.toLowerCase() as keyof typeof colors;
    
    return (
      <div className={`w-full h-48 bg-gradient-to-br ${colors[subjectKey] || colors.reading} flex items-center justify-center`}>
        <span className="text-6xl">{icons[subjectKey] || icons.reading}</span>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      data-testid={`content-card-${lesson.id}`}
    >
      <Card className="overflow-hidden shadow-lg border border-border card-hover">
        {lesson.imageUrl ? (
          <img 
            src={lesson.imageUrl} 
            alt={lesson.title}
            className="w-full h-48 object-cover"
          />
        ) : (
          getPlaceholderImage(lesson.subject)
        )}
        
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <Badge 
              variant="secondary" 
              className={`${getSubjectColor(lesson.subject)} border`}
            >
              {getSubjectIcon(lesson.subject)}
              <span className="ml-1">{lesson.subject}</span>
            </Badge>
            
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="w-4 h-4 mr-1" />
              <span>{lesson.estimatedDuration} min</span>
            </div>
          </div>
          
          <h3 className="text-xl font-semibold mb-2 text-foreground" data-testid="lesson-title">
            {lesson.title}
          </h3>
          
          <p className="text-muted-foreground mb-4 line-clamp-2" data-testid="lesson-description">
            {lesson.description}
          </p>
          
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              {lesson.difficultyLevel}
            </Badge>
            
            <Link href={`/learning/${lesson.id}`}>
              <Button 
                className="hover-elevate"
                data-testid="button-start-lesson"
              >
                Start Learning
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
