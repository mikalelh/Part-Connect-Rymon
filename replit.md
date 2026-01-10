# Rymon Auto Sales - Auto Parts Marketplace

## Overview

This is a full-stack auto parts marketplace application for Rymon Auto Sales, a Canadian automotive business. The platform allows the admin to list auto parts for sale with images, and provides a browsable inventory for all visitors. Built with a React frontend and Express backend, it features simple password-based admin authentication and AWS S3 for image uploads. Designed to be portable for AWS Lightsail deployment.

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
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Simple password-based admin login (portable)
- **Session Storage**: In-memory store (memorystore) for portability
- **File Uploads**: Presigned URL pattern with AWS S3

API routes are centralized in `server/routes.ts` with:
- Type-safe route definitions in `shared/routes.ts`
- Database storage abstraction in `server/storage.ts`
- Simple auth in `server/auth/simpleAuth.ts`
- S3 storage in `server/storage/s3Storage.ts`

### Data Storage
- **Database**: PostgreSQL (any provider - Lightsail, RDS, etc.)
- **Schema**: Defined in `shared/schema.ts` using Drizzle
- **Tables**:
  - `users` - User accounts
  - `sessions` - Session storage
  - `parts` - Auto parts listings with seller references

### Authentication Flow
Simple password-based admin authentication:
- Single admin password stored in `ADMIN_PASSWORD` environment variable
- Session-based authentication using in-memory store
- Protected routes via `isAuthenticated` and `isAdmin` middleware
- Login dialog modal on frontend

### File Upload Pattern
Two-step presigned URL flow with AWS S3:
1. Client requests presigned URL from `/api/uploads/request-url` (sends metadata only)
2. Client uploads file directly to AWS S3 using the presigned URL
3. Client stores the resulting object URL in the database

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations via `npm run db:push`

### Authentication
- **Simple Password Auth**: Single admin password
- **Environment Variables Required**:
  - `ADMIN_PASSWORD` - Admin login password
  - `SESSION_SECRET` - Session encryption key (required in production)
  - `ADMIN_EMAIL` - Admin email for display (optional)

### Storage
- **AWS S3**: File/image storage via `@aws-sdk/client-s3`
- **Environment Variables**:
  - `AWS_ACCESS_KEY_ID` - AWS access key
  - `AWS_SECRET_ACCESS_KEY` - AWS secret key
  - `AWS_S3_BUCKET` - S3 bucket name
  - `AWS_REGION` - AWS region (default: us-east-1)

### UI Libraries
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Lucide React**: Icon library

### Key NPM Packages
- `@tanstack/react-query` - Server state management
- `drizzle-orm` / `drizzle-zod` - Database ORM and schema validation
- `zod` - Runtime type validation
- `wouter` - Client-side routing
- `framer-motion` - Animations
- `@aws-sdk/client-s3` - AWS S3 client
- `@aws-sdk/s3-request-presigner` - S3 presigned URL generation
- `memorystore` - In-memory session storage

## Deployment

See `DEPLOYMENT.md` for full AWS Lightsail deployment instructions.

### Required Environment Variables for Production
- `DATABASE_URL` - PostgreSQL connection string
- `ADMIN_PASSWORD` - Admin login password
- `SESSION_SECRET` - Session encryption key
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AWS_S3_BUCKET` - S3 bucket name
- `AWS_REGION` - AWS region
- `NODE_ENV=production`
