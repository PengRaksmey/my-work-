# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server with Vite
- `npm run build` - Build for production (runs TypeScript compilation then Vite build)
- `npm run lint` - Run ESLint for code quality checks
- `npm run preview` - Preview production build locally

## Project Architecture

This is a React + TypeScript frontend application for a Model School Management System (ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ) built with:

### Tech Stack
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Framework**: Ant Design (antd) with Happy Work Theme
- **Styling**: Tailwind CSS v4
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios
- **Drag & Drop**: @dnd-kit for sortable functionality
- **Date Handling**: Day.js with Khmer locale support

### Core Architecture Patterns

#### Context-Based State Management
The application uses React Context for global state:
- `AuthContext` - Manages user authentication state, roles, and permissions
- `AppSettingsContext` - Handles theme (light/dark/auto), language (km/en), and UI preferences

#### Backend Integration
- **API Configuration**: Centralized in `src/utils/config.ts` with base URL and storage paths
- **HTTP Client**: Custom Axios instance in `src/api/api.ts` with:
  - Automatic Bearer token injection from localStorage
  - Global error handling with field-level validation support
  - Structured error responses for 400/401/403/404/422/500 status codes

#### Permission-Based Access Control
- Menu items filtered by user permissions using `permission` property
- Role-based routing protection in MainLayout
- Token-based authentication with automatic redirect to login

### Key Components Structure

#### Layout System
- `MainLayout` - Main application shell with collapsible sidebar, breadcrumbs, and theme support
- `HeaderTop` - Top navigation bar component
- Responsive design with mobile breakpoints

#### Page Organization
Pages are organized by functional domains:
- **Authentication**: `pages/auth/` - Login functionality
- **User Management**: `pages/users/` - Users, Roles, Permissions
- **School Management**: `pages/` - Regions, Provinces, Districts, Communes, Schools, Project Types
- **Overview**: `pages/overviews/` - Dashboard/landing page

#### Service Layer
API services are modularized in `src/api/`:
- Each entity has its own service file (e.g., `userServices.ts`, `provinceServices.ts`)
- `mapApiErrors.ts` provides error handling utilities
- Consistent API response handling across all services

### Multi-Language Support
- Khmer (km) as primary language with English (en) fallback
- Ant Design locale integration (`kmKH`, `enUS`)
- Day.js locale configuration for date formatting

### Theme System
- Three theme modes: light, dark, auto (follows system preference)
- Consistent theming across Ant Design components and custom CSS
- CSS custom properties for dynamic theme switching

### Development Considerations
- TypeScript strict mode enabled
- ESLint configuration with React-specific rules
- Vite for fast development and optimized builds
- The backend API is expected to run on `http://localhost:8000/api/`