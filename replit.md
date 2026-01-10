# Rymon Auto Sales - Auto Parts Marketplace

## Overview

This is a full-stack auto parts marketplace application for Rymon Auto Sales, a Canadian automotive business. The platform allows authenticated users to list auto parts for sale with images, and provides a browsable inventory for all visitors. Built with a React frontend and Express backend, it features Replit Auth for authentication and Google Cloud Storage for image uploads.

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
- Pages in `client/src/pages/` (Home, PartDetails, SellPart)
- Reusable components in `client/src/components/`
- Custom hooks in `client/src/hooks/` for auth, parts data, uploads
- UI primitives from shadcn/ui in `client/src/components/ui/`

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Replit Auth (OpenID Connect)
- **Session Storage**: PostgreSQL via connect-pg-simple
- **File Uploads**: Presigned URL pattern with Google Cloud Storage

API routes are centralized in `server/routes.ts` with:
- Type-safe route definitions in `shared/routes.ts`
- Database storage abstraction in `server/storage.ts`
- Auth integration in `server/replit_integrations/auth/`
- Object storage in `server/replit_integrations/object_storage/`

### Data Storage
- **Database**: PostgreSQL (provisioned via Replit)
- **Schema**: Defined in `shared/schema.ts` using Drizzle
- **Tables**:
  - `users` - User accounts from Replit Auth
  - `sessions` - Session storage for authentication
  - `parts` - Auto parts listings with seller references

### Authentication Flow
Uses Replit Auth (OIDC) with:
- Passport.js strategy for OpenID Connect
- Session-based authentication stored in PostgreSQL
- Protected routes via `isAuthenticated` middleware
- User data synced to database on login

### File Upload Pattern
Two-step presigned URL flow:
1. Client requests presigned URL from `/api/uploads/request-url` (sends metadata only)
2. Client uploads file directly to Google Cloud Storage using the presigned URL
3. Client stores the resulting object URL in the database

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations via `npm run db:push`

### Authentication
- **Replit Auth**: OpenID Connect provider at `https://replit.com/oidc`
- **Environment Variables Required**:
  - `SESSION_SECRET` - Session encryption key
  - `REPL_ID` - Replit deployment identifier (auto-set by Replit)

### Storage
- **Google Cloud Storage**: File/image storage via `@google-cloud/storage`
- **Replit Sidecar**: Local endpoint at `http://127.0.0.1:1106` for credential management
- **Environment Variables**:
  - `PUBLIC_OBJECT_SEARCH_PATHS` - Paths for public object access

### UI Libraries
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Lucide React**: Icon library
- **Uppy**: File upload widget with AWS S3-compatible presigned URL support

### Key NPM Packages
- `@tanstack/react-query` - Server state management
- `drizzle-orm` / `drizzle-zod` - Database ORM and schema validation
- `zod` - Runtime type validation
- `wouter` - Client-side routing
- `framer-motion` - Animations