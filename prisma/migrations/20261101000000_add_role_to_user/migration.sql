-- AlterTable: Add role column to User (was in schema but not in DB)
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "role" TEXT NOT NULL DEFAULT 'USER';

