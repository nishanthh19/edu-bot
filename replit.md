# Overview

EduBot is an AI-powered educational platform designed for children aged 6-14, featuring personalized learning experiences through interactive content, real-time chat assistance, and adaptive recommendations. The application uses modern web technologies to deliver engaging educational content including stories, quizzes, and interactive lessons across subjects like Math, Science, and Reading.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **Routing**: Wouter for lightweight client-side routing
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system and CSS variables
- **State Management**: React Context API for authentication and learning state
- **Data Fetching**: TanStack Query (React Query) for server state management
- **Animations**: Framer Motion for smooth UI transitions
- **Voice Features**: Web Speech API for speech recognition and text-to-speech

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development**: Hot reload via Vite middleware integration
- **API Design**: RESTful endpoints with structured error handling
- **Request Logging**: Custom middleware for API request/response logging

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Design**: Comprehensive educational data model including:
  - User management with role-based access (student, teacher, admin, parent)
  - Learning preferences and personalization data
  - Lesson content with JSONB for flexible content storage
  - Progress tracking and streak management
  - Chat sessions and recommendation systems
- **Migrations**: Drizzle Kit for database schema management

## Authentication and Authorization
- **User Roles**: Multi-role system supporting students, teachers, admins, and parents
- **Session Management**: Cookie-based sessions with PostgreSQL session store
- **Context-Based Auth**: React Context for client-side authentication state

## External Dependencies
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Development Platform**: Replit with specialized plugins and runtime error handling
- **Font Services**: Google Fonts for typography (DM Sans, Architects Daughter, Fira Code, Geist Mono)
- **Package Management**: npm with comprehensive UI component ecosystem via Radix UI

The architecture emphasizes modularity, type safety, and developer experience while providing a scalable foundation for educational content delivery and user interaction tracking.