-- Create UserRole enum
CREATE TYPE "UserRole" AS ENUM ('admin', 'student');

-- Add role to User
ALTER TABLE "User" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'student';

-- Add project detail fields
ALTER TABLE "Project" ADD COLUMN "clientBrief"           TEXT;
ALTER TABLE "Project" ADD COLUMN "technicalRequirements" TEXT;
ALTER TABLE "Project" ADD COLUMN "acceptanceCriteria"    TEXT;
