# Overview

DarkEye is a comprehensive cybersecurity dashboard application designed to visualize and analyze dark web threat intelligence data. The system provides security analysts with real-time monitoring capabilities for threats, credentials, and malicious activities discovered on dark web sites. Built as a full-stack web application, it features a dark-themed, SOC-analyst-friendly interface with interactive charts, data tables, and threat classification systems.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with React and TypeScript, utilizing a modern component-based architecture:

- **UI Framework**: React with TypeScript for type safety and better developer experience
- **Styling**: TailwindCSS with shadcn/ui component library for consistent, dark-themed design
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Recharts for data visualization with TradingView Lightweight Charts for time series
- **Build Tool**: Vite for fast development and optimized production builds

The component structure follows a dashboard pattern with modular components for different data visualizations (summary cards, charts, tables) that can be independently updated and maintained.

## Backend Architecture

The backend follows a RESTful API design using Node.js and Express:

- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the stack
- **API Design**: RESTful endpoints for threat data, aggregations, and search functionality
- **Data Processing**: In-memory storage with interface for future database integration
- **Middleware**: CORS handling, request logging, and error handling

The API provides endpoints for summary statistics, paginated threat data, site rankings, risk distributions, time series data, and credential search functionality.

## Data Storage Solutions

The application uses a flexible storage architecture:

- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Schema Design**: Structured tables for darkweb documents and users with JSON fields for flexible credential storage
- **Development Storage**: In-memory storage implementation for development and testing
- **Migrations**: Drizzle Kit for database schema management and migrations

The data model centers around darkweb documents containing onion URLs, threat classifications, risk scores, urgency levels, and associated credentials.

## Authentication and Authorization

Currently implements a basic user system:

- **User Management**: Simple user schema with username/password authentication
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **Security**: Prepared for implementation of authentication middleware

## External Dependencies

The system integrates several key external services and libraries:

- **Database**: Neon Database (@neondatabase/serverless) for PostgreSQL hosting
- **UI Components**: Extensive Radix UI component library for accessible, customizable components
- **Charts**: Recharts for standard charts and TradingView Lightweight Charts for financial-style time series
- **Development Tools**: Replit-specific plugins for development environment integration
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Date Processing**: date-fns for date manipulation and formatting

The application is structured for deployment on Replit with specific configuration for development tools and runtime error handling.