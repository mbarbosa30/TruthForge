# TruthForge Lite

## Overview

TruthForge Lite is a truth-seeking mobile web application where users submit yes/no questions and receive AI-powered debates from multiple Large Language Models (LLMs). The app aggregates responses from ChatGPT, Claude, Gemini, Perplexity, and Grok to provide comprehensive analysis with truth-focused metrics that prioritize factual accuracy over opinions or media bias.

The application features a single-page scrolling layout optimized for mobile devices, with guest access for question submission and login-gated access for full debate results and community features. Users can explore historical questions, vote on relevance, and participate in discussions through a commenting system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent UI patterns
- **Routing**: Wouter for lightweight client-side routing with auth-based route protection
- **State Management**: TanStack React Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas
- **Authentication Flow**: Conditional rendering between Landing and Home pages based on authentication status

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints with standardized error handling and request logging
- **Authentication**: Replit OAuth integration with Passport.js strategy
- **Session Management**: Express sessions with PostgreSQL session store for persistence
- **Middleware**: Request timing, JSON response capturing, and error boundary handling

### Database Design
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database queries and schema management
- **Schema Structure**:
  - Users table for Replit OAuth user profiles
  - Questions table with category classification and user stance tracking
  - LLM responses table storing individual AI model outputs
  - Question metrics table for calculated truth-seeking percentages
  - Voting and commenting systems for community engagement
  - Question clustering for related content grouping

### AI Integration Architecture
- **Multi-LLM Strategy**: Parallel processing of questions across five AI providers
- **Provider Configuration**:
  - OpenAI GPT-5 for general reasoning
  - Anthropic Claude Sonnet 4 for analytical depth
  - Google Gemini for factual verification
  - Perplexity for real-time information access
  - xAI Grok for alternative perspectives
- **Response Processing**: Structured analysis with confidence levels and bias detection
- **Metrics Calculation**: Custom algorithms for consensus, confidence, bias awareness, reliability, and clarity scoring

### Truth-Seeking Metrics System
- **Consensus Calculation**: Weighted agreement percentage with groupthink penalties and independent reasoning bonuses
- **Confidence Scoring**: Self-assessed confidence adjusted for verifiable axioms vs unsubstantiated claims
- **Bias Awareness**: Detection of opinionated language and media-influenced phrasing
- **Reliability Assessment**: Cross-verification of claims with empirical evidence
- **Clarity Measurement**: Readability analysis with logical flow bonuses

### Guest vs Authenticated Experience
- **Guest Access**: Question submission with teaser results showing blurred metrics
- **Authenticated Features**: Full LLM debate access, detailed metrics, voting, commenting, and benchmark comparisons
- **Progressive Enhancement**: Seamless upgrade path from guest to authenticated user

## External Dependencies

### Authentication Services
- **Replit Auth**: OAuth provider for user authentication with profile data integration
- **Passport.js**: Authentication middleware for OAuth strategy implementation

### AI/LLM Services
- **OpenAI API**: GPT-5 model access for primary reasoning capabilities
- **Anthropic API**: Claude Sonnet 4 for advanced analytical processing
- **Google Gemini API**: Factual verification and knowledge base queries
- **Perplexity API**: Real-time information access with web search capabilities
- **xAI/Grok API**: Alternative perspective generation and contrarian analysis

### Database and Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Replit Deployment**: Integrated hosting platform with environment variable management
- **Session Storage**: PostgreSQL-backed session persistence for authentication state

### Development Tools
- **Vite**: Frontend build tool with hot module replacement and TypeScript support
- **Drizzle Kit**: Database migration and schema management tools
- **ESBuild**: Server-side bundling for production deployment
- **TanStack Query**: Client-side data fetching with caching and synchronization

### UI/UX Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent visual elements
- **React Hook Form**: Form state management with validation
- **Date-fns**: Date formatting and manipulation utilities