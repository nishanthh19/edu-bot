import { 
  type User, 
  type InsertUser,
  type LearningPreferences,
  type InsertLearningPreferences,
  type Lesson,
  type InsertLesson,
  type UserProgress,
  type InsertUserProgress,
  type LearningStreak,
  type InsertLearningStreak,
  type ChatSession,
  type InsertChatSession,
  type Recommendation,
  type InsertRecommendation
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Learning preferences
  getLearningPreferences(userId: string): Promise<LearningPreferences | undefined>;
  createLearningPreferences(preferences: InsertLearningPreferences): Promise<LearningPreferences>;
  updateLearningPreferences(userId: string, updates: Partial<LearningPreferences>): Promise<LearningPreferences | undefined>;
  
  // Lessons
  getLessons(): Promise<Lesson[]>;
  getLesson(id: string): Promise<Lesson | undefined>;
  getLessonsBySubject(subject: string): Promise<Lesson[]>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: string, updates: Partial<Lesson>): Promise<Lesson | undefined>;
  
  // User progress
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserLessonProgress(userId: string, lessonId: string): Promise<UserProgress | undefined>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined>;
  
  // Learning streaks
  getLearningStreak(userId: string): Promise<LearningStreak | undefined>;
  updateLearningStreak(userId: string, updates: Partial<LearningStreak>): Promise<LearningStreak>;
  
  // Chat sessions
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getUserChatSessions(userId: string): Promise<ChatSession[]>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: string, updates: Partial<ChatSession>): Promise<ChatSession | undefined>;
  
  // Recommendations
  getUserRecommendations(userId: string): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  getStudentProgress(): Promise<(UserProgress & { user: User; lesson: Lesson })[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private learningPreferences: Map<string, LearningPreferences> = new Map();
  private lessons: Map<string, Lesson> = new Map();
  private userProgress: Map<string, UserProgress> = new Map();
  private learningStreaks: Map<string, LearningStreak> = new Map();
  private chatSessions: Map<string, ChatSession> = new Map();
  private recommendations: Map<string, Recommendation> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create sample lessons
    const mathLesson: Lesson = {
      id: "lesson-1",
      title: "Fun with Fractions",
      description: "Learn fractions through pizza slices and chocolate bars!",
      subject: "Math",
      ageGroup: "6-8",
      difficultyLevel: "beginner",
      estimatedDuration: 15,
      contentType: "interactive",
      content: { type: "fraction_game", data: {} },
      imageUrl: "/images/math-fractions.jpg",
      isActive: true,
      createdAt: new Date(),
    };

    const scienceLesson: Lesson = {
      id: "lesson-2",
      title: "Journey to Mars",
      description: "Explore the red planet and learn about space travel!",
      subject: "Science",
      ageGroup: "9-11",
      difficultyLevel: "intermediate",
      estimatedDuration: 20,
      contentType: "story",
      content: { type: "space_adventure", data: {} },
      imageUrl: "/images/space-mars.jpg",
      isActive: true,
      createdAt: new Date(),
    };

    const readingLesson: Lesson = {
      id: "lesson-3",
      title: "The Magic Forest",
      description: "An enchanting story about friendship and adventure!",
      subject: "Reading",
      ageGroup: "6-8",
      difficultyLevel: "beginner",
      estimatedDuration: 12,
      contentType: "story",
      content: { type: "interactive_story", data: {} },
      imageUrl: "/images/magic-forest.jpg",
      isActive: true,
      createdAt: new Date(),
    };

    this.lessons.set(mathLesson.id, mathLesson);
    this.lessons.set(scienceLesson.id, scienceLesson);
    this.lessons.set(readingLesson.id, readingLesson);

    // Create sample user
    const sampleUser: User = {
      id: "user-1",
      username: "alexjohnson",
      email: "alex@example.com",
      firstName: "Alex",
      lastName: "Johnson",
      role: "student",
      ageGroup: "6-8",
      grade: "Grade 3",
      avatar: null,
      createdAt: new Date(),
    };

    this.users.set(sampleUser.id, sampleUser);

    // Create learning preferences
    const preferences: LearningPreferences = {
      id: "pref-1",
      userId: sampleUser.id,
      favoriteSubject: "Mathematics",
      learningPace: "normal",
      interests: ["math", "science", "space"],
      difficultyLevel: "beginner",
    };

    this.learningPreferences.set(sampleUser.id, preferences);

    // Create learning streak
    const streak: LearningStreak = {
      id: "streak-1",
      userId: sampleUser.id,
      currentStreak: 7,
      longestStreak: 12,
      lastActivityDate: new Date(),
    };

    this.learningStreaks.set(sampleUser.id, streak);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getLearningPreferences(userId: string): Promise<LearningPreferences | undefined> {
    return this.learningPreferences.get(userId);
  }

  async createLearningPreferences(preferences: InsertLearningPreferences): Promise<LearningPreferences> {
    const id = randomUUID();
    const newPreferences: LearningPreferences = { ...preferences, id };
    this.learningPreferences.set(preferences.userId, newPreferences);
    return newPreferences;
  }

  async updateLearningPreferences(userId: string, updates: Partial<LearningPreferences>): Promise<LearningPreferences | undefined> {
    const preferences = this.learningPreferences.get(userId);
    if (!preferences) return undefined;
    
    const updated = { ...preferences, ...updates };
    this.learningPreferences.set(userId, updated);
    return updated;
  }

  async getLessons(): Promise<Lesson[]> {
    return Array.from(this.lessons.values()).filter(lesson => lesson.isActive);
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    return this.lessons.get(id);
  }

  async getLessonsBySubject(subject: string): Promise<Lesson[]> {
    return Array.from(this.lessons.values()).filter(
      lesson => lesson.subject.toLowerCase() === subject.toLowerCase() && lesson.isActive
    );
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const id = randomUUID();
    const lesson: Lesson = { ...insertLesson, id, createdAt: new Date() };
    this.lessons.set(id, lesson);
    return lesson;
  }

  async updateLesson(id: string, updates: Partial<Lesson>): Promise<Lesson | undefined> {
    const lesson = this.lessons.get(id);
    if (!lesson) return undefined;
    
    const updated = { ...lesson, ...updates };
    this.lessons.set(id, updated);
    return updated;
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(
      progress => progress.userId === userId
    );
  }

  async getUserLessonProgress(userId: string, lessonId: string): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(
      progress => progress.userId === userId && progress.lessonId === lessonId
    );
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const id = randomUUID();
    const progress: UserProgress = { ...insertProgress, id, createdAt: new Date() };
    this.userProgress.set(id, progress);
    return progress;
  }

  async updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const progress = this.userProgress.get(id);
    if (!progress) return undefined;
    
    const updated = { ...progress, ...updates };
    this.userProgress.set(id, updated);
    return updated;
  }

  async getLearningStreak(userId: string): Promise<LearningStreak | undefined> {
    return this.learningStreaks.get(userId);
  }

  async updateLearningStreak(userId: string, updates: Partial<LearningStreak>): Promise<LearningStreak> {
    const existing = this.learningStreaks.get(userId);
    const streak: LearningStreak = existing 
      ? { ...existing, ...updates }
      : { id: randomUUID(), userId, currentStreak: 0, longestStreak: 0, lastActivityDate: null, ...updates };
    
    this.learningStreaks.set(userId, streak);
    return streak;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async getUserChatSessions(userId: string): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values()).filter(
      session => session.userId === userId
    );
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const session: ChatSession = { ...insertSession, id, createdAt: new Date() };
    this.chatSessions.set(id, session);
    return session;
  }

  async updateChatSession(id: string, updates: Partial<ChatSession>): Promise<ChatSession | undefined> {
    const session = this.chatSessions.get(id);
    if (!session) return undefined;
    
    const updated = { ...session, ...updates };
    this.chatSessions.set(id, updated);
    return updated;
  }

  async getUserRecommendations(userId: string): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values()).filter(
      rec => rec.userId === userId
    );
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    const id = randomUUID();
    const recommendation: Recommendation = { ...insertRecommendation, id, createdAt: new Date() };
    this.recommendations.set(id, recommendation);
    return recommendation;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getStudentProgress(): Promise<(UserProgress & { user: User; lesson: Lesson })[]> {
    const progress = Array.from(this.userProgress.values());
    return progress.map(p => ({
      ...p,
      user: this.users.get(p.userId)!,
      lesson: this.lessons.get(p.lessonId)!,
    })).filter(p => p.user && p.lesson);
  }
}

export const storage = new MemStorage();
