# Rymon Auto Sales - Auto Parts Marketplace

## Overview

This is a full-stack auto parts marketplace application for Rymon Auto Sales, a Canadian automotive business. The platform allows the admin to list auto parts for sale with images, and provides a browsable inventory for all visitors. Built with a React frontend and Express backend, it features simple password-based admin authentication, SQLite database, and local file uploads. Designed to be fully portable for AWS Lightsail or any other server deployment with no external dependencies.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for page transitions and hover effects
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite

The frontend follows a component-based architecture with:
- Pages in `client/src/pages/` (Home, PartDetails, SellPart, Inventory)
- Reusable components in `client/src/components/`
- Custom hooks in `client/src/hooks/` for auth, parts data, uploads
- UI primitives from shadcn/ui in `client/src/components/ui/`

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **Database**: SQLite via better-sqlite3
- **ORM**: Drizzle ORM
- **Authentication**: Simple password-based admin login
- **Session Storage**: In-memory store (memorystore)
- **File Uploads**: Local disk storage via multer

API routes are centralized in `server/routes.ts` with:
- Type-safe route definitions in `shared/routes.ts`
- Database storage abstraction in `server/storage.ts`
- Simple auth in `server/auth/simpleAuth.ts`
- Local uploads in `server/storage/localUpload.ts`

### Data Storage
- **Database**: SQLite stored in `./data/rymon.db`
- **Schema**: Defined in `shared/schema.ts` using Drizzle
- **Tables**:
  - `users` - User accounts
  - `parts` - Auto parts listings with seller references
- **Uploads**: Stored in `./data/uploads/`

### Authentication Flow
Simple password-based admin authentication:
- Single admin password stored in `ADMIN_PASSWORD` environment variable
- Session-based authentication using in-memory store
- Protected routes via `isAuthenticated` and `isAdmin` middleware
- Login dialog modal on frontend

### File Upload Pattern
Direct multipart upload flow:
1. Client sends file via FormData to `/api/uploads`
2. Server saves file to `./data/uploads/` with UUID filename
3. Server returns URL path `/uploads/{filename}`
4. Client stores the URL in the database

## External Dependencies

### Database
- **SQLite**: Local file-based database, no external server needed
- **Location**: `./data/rymon.db`

### Authentication
- **Simple Password Auth**: Single admin password
- **Environment Variables Required**:
  - `ADMIN_PASSWORD` - Admin login password
  - `SESSION_SECRET` - Session encryption key (required in production)
  - `ADMIN_EMAIL` - Admin email for display (optional)

### Storage
- **Local Disk**: Images stored in `./data/uploads/`
- **No cloud services required**

### UI Libraries
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Lucide React**: Icon library

### Key NPM Packages
- `@tanstack/react-query` - Server state management
- `drizzle-orm` - Database ORM
- `better-sqlite3` - SQLite driver
- `zod` - Runtime type validation
- `wouter` - Client-side routing
- `framer-motion` - Animations
- `multer` - File upload handling
- `memorystore` - In-memory session storage

## Deployment

See `DEPLOYMENT.md` for full AWS Lightsail deployment instructions.

### Required Environment Variables for Production
- `ADMIN_PASSWORD` - Admin login password
- `SESSION_SECRET` - Session encryption key
- `NODE_ENV=production`

### Optional Environment Variables
- `ADMIN_EMAIL` - Admin email for display
- `DATA_DIR` - Directory for database (default: ./data)
- `UPLOAD_DIR` - Directory for uploads (default: ./data/uploads)
