import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertLearningPreferencesSchema, insertLessonSchema, insertUserProgressSchema, insertChatSessionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication and user management
  app.get("/api/users/current", async (req, res) => {
    try {
      // For demo purposes, return the sample user
      const user = await storage.getUser("user-1");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get current user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Learning preferences
  app.get("/api/users/:userId/preferences", async (req, res) => {
    try {
      const { userId } = req.params;
      const preferences = await storage.getLearningPreferences(userId);
      if (!preferences) {
        return res.status(404).json({ message: "Preferences not found" });
      }
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ message: "Failed to get preferences" });
    }
  });

  app.post("/api/users/:userId/preferences", async (req, res) => {
    try {
      const { userId } = req.params;
      const preferencesData = insertLearningPreferencesSchema.parse({ ...req.body, userId });
      const preferences = await storage.createLearningPreferences(preferencesData);
      res.status(201).json(preferences);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid preferences data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create preferences" });
    }
  });

  app.put("/api/users/:userId/preferences", async (req, res) => {
    try {
      const { userId } = req.params;
      const updates = req.body;
      const preferences = await storage.updateLearningPreferences(userId, updates);
      if (!preferences) {
        return res.status(404).json({ message: "Preferences not found" });
      }
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // Lessons
  app.get("/api/lessons", async (req, res) => {
    try {
      const { subject } = req.query;
      let lessons;
      if (subject && typeof subject === 'string') {
        lessons = await storage.getLessonsBySubject(subject);
      } else {
        lessons = await storage.getLessons();
      }
      res.json(lessons);
    } catch (error) {
      res.status(500).json({ message: "Failed to get lessons" });
    }
  });

  app.get("/api/lessons/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const lesson = await storage.getLesson(id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      res.status(500).json({ message: "Failed to get lesson" });
    }
  });

  app.post("/api/lessons", async (req, res) => {
    try {
      const lessonData = insertLessonSchema.parse(req.body);
      const lesson = await storage.createLesson(lessonData);
      res.status(201).json(lesson);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid lesson data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create lesson" });
    }
  });

  // Recommendations (AI-powered)
  app.get("/api/users/:userId/recommendations", async (req, res) => {
    try {
      const { userId } = req.params;
      const recommendations = await storage.getUserRecommendations(userId);
      
      // Get lesson details for each recommendation
      const recommendationsWithLessons = await Promise.all(
        recommendations.map(async (rec) => {
          const lesson = await storage.getLesson(rec.lessonId);
          return { ...rec, lesson };
        })
      );
      
      res.json(recommendationsWithLessons);
    } catch (error) {
      res.status(500).json({ message: "Failed to get recommendations" });
    }
  });

  // User progress
  app.get("/api/users/:userId/progress", async (req, res) => {
    try {
      const { userId } = req.params;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user progress" });
    }
  });

  app.post("/api/users/:userId/progress", async (req, res) => {
    try {
      const { userId } = req.params;
      const progressData = insertUserProgressSchema.parse({ ...req.body, userId });
      const progress = await storage.createUserProgress(progressData);
      res.status(201).json(progress);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid progress data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create progress" });
    }
  });

  app.put("/api/progress/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const progress = await storage.updateUserProgress(id, updates);
      if (!progress) {
        return res.status(404).json({ message: "Progress not found" });
      }
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  // Learning streaks
  app.get("/api/users/:userId/streak", async (req, res) => {
    try {
      const { userId } = req.params;
      const streak = await storage.getLearningStreak(userId);
      if (!streak) {
        return res.status(404).json({ message: "Streak not found" });
      }
      res.json(streak);
    } catch (error) {
      res.status(500).json({ message: "Failed to get learning streak" });
    }
  });

  app.put("/api/users/:userId/streak", async (req, res) => {
    try {
      const { userId } = req.params;
      const updates = req.body;
      const streak = await storage.updateLearningStreak(userId, updates);
      res.json(streak);
    } catch (error) {
      res.status(500).json({ message: "Failed to update learning streak" });
    }
  });

  // Chat sessions and AI interaction
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, userId, lessonId, sessionId } = req.body;
      
      if (!message || !userId) {
        return res.status(400).json({ message: "Message and userId are required" });
      }

      // Simulate AI response based on message content
      let aiResponse = "I'm here to help you learn! Can you tell me more about what you'd like to explore?";
      
      if (message.toLowerCase().includes("fraction")) {
        aiResponse = "Great question about fractions! A fraction represents a part of a whole. For example, if you have a pizza cut into 4 equal pieces and you eat 1 piece, you've eaten 1/4 of the pizza! 🍕";
      } else if (message.toLowerCase().includes("mars") || message.toLowerCase().includes("space")) {
        aiResponse = "Mars is fascinating! It's called the 'Red Planet' because of iron oxide (rust) on its surface. Did you know it takes about 7 months to travel from Earth to Mars? 🚀";
      } else if (message.toLowerCase().includes("story") || message.toLowerCase().includes("forest")) {
        aiResponse = "Stories can take us on amazing adventures! In magical forests, we might meet talking animals, discover hidden treasures, or learn important lessons about friendship. What kind of adventure would you like to go on? ✨";
      } else if (message.toLowerCase().includes("help") || message.toLowerCase().includes("question")) {
        aiResponse = "I'm always happy to help! You can ask me about math, science, reading, or any topic you're curious about. What would you like to learn today? 🤔";
      }

      res.json({
        response: aiResponse,
        timestamp: new Date().toISOString(),
        sessionId: sessionId || "session-" + Date.now()
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  app.get("/api/users/:userId/chat-sessions", async (req, res) => {
    try {
      const { userId } = req.params;
      const sessions = await storage.getUserChatSessions(userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get chat sessions" });
    }
  });

  // Admin endpoints
  app.get("/api/admin/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to get users" });
    }
  });

  app.get("/api/admin/progress", async (req, res) => {
    try {
      const progressData = await storage.getStudentProgress();
      res.json(progressData);
    } catch (error) {
      res.status(500).json({ message: "Failed to get student progress" });
    }
  });

  app.get("/api/admin/metrics", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const allProgress = await storage.getStudentProgress();
      
      const totalStudents = users.filter(u => u.role === 'student').length;
      const completedLessons = allProgress.filter(p => p.status === 'completed').length;
      const totalLessons = allProgress.length;
      const avgCompletion = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
      const activeSessions = Math.floor(Math.random() * 50) + 20; // Simulated
      const avgScore = allProgress.length > 0 
        ? Math.round(allProgress.reduce((sum, p) => sum + (p.score || 0), 0) / allProgress.length * 10) / 10
        : 0;

      res.json({
        totalStudents,
        avgCompletion,
        activeSessions,
        avgScore
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get admin metrics" });
    }
  });

  // Text-to-speech endpoint
  app.post("/api/tts", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ message: "Text is required" });
      }
      
      // In a real implementation, this would integrate with a TTS service
      res.json({
        message: "Text-to-speech request processed",
        text,
        audioUrl: null // Would return actual audio URL in production
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process text-to-speech" });
    }
  });

  // Speech-to-text endpoint
  app.post("/api/stt", async (req, res) => {
    try {
      const { audioData } = req.body;
      if (!audioData) {
        return res.status(400).json({ message: "Audio data is required" });
      }
      
      // In a real implementation, this would integrate with a STT service
      res.json({
        message: "Speech-to-text request processed",
        transcription: "Sample transcription" // Would return actual transcription in production
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process speech-to-text" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
