/*
  Warnings:

  - The values [planning,active,completed,cancelled] on the enum `SprintStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [backlog,todo,in_progress,in_review,done,cancelled] on the enum `TaskStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `endDate` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `ownerId` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `teamId` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Sprint` table. All the data in the column will be lost.
  - You are about to drop the column `goal` on the `Sprint` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Sprint` table. All the data in the column will be lost.
  - You are about to drop the column `projectId` on the `Sprint` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Sprint` table. All the data in the column will be lost.
  - You are about to drop the column `velocity` on the `Sprint` table. All the data in the column will be lost.
  - You are about to drop the column `blockers` on the `StandupPost` table. All the data in the column will be lost.
  - You are about to drop the column `mood` on the `StandupPost` table. All the data in the column will be lost.
  - You are about to drop the column `postedAt` on the `StandupPost` table. All the data in the column will be lost.
  - You are about to drop the column `teamId` on the `StandupPost` table. All the data in the column will be lost.
  - You are about to drop the column `today` on the `StandupPost` table. All the data in the column will be lost.
  - You are about to drop the column `yesterday` on the `StandupPost` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `dueDate` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `parentId` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `priority` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `projectId` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `reporterId` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `tags` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `avatarUrl` on the `Team` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Team` table. All the data in the column will be lost.
  - You are about to drop the column `ownerId` on the `Team` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `Team` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Team` table. All the data in the column will be lost.
  - The primary key for the `TeamMember` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `avatarUrl` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `role` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `authorId` on the `WikiPage` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `WikiPage` table. All the data in the column will be lost.
  - You are about to drop the column `lastEditorId` on the `WikiPage` table. All the data in the column will be lost.
  - You are about to drop the column `parentId` on the `WikiPage` table. All the data in the column will be lost.
  - You are about to drop the column `projectId` on the `WikiPage` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `WikiPage` table. All the data in the column will be lost.
  - You are about to drop the column `tags` on the `WikiPage` table. All the data in the column will be lost.
  - You are about to drop the column `version` on the `WikiPage` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[projectAssignmentId,number]` on the table `Sprint` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[teamId,userId]` on the table `TeamMember` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `durationSprints` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `level` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Added the required column `track` to the `Project` table without a default value. This is not possible if the table is not empty.
  - Made the column `description` on table `Project` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `number` to the `Sprint` table without a default value. This is not possible if the table is not empty.
  - Added the required column `projectAssignmentId` to the `Sprint` table without a default value. This is not possible if the table is not empty.
  - Added the required column `doing` to the `StandupPost` table without a default value. This is not possible if the table is not empty.
  - Added the required column `done` to the `StandupPost` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sprintId` to the `StandupPost` table without a default value. This is not possible if the table is not empty.
  - Made the column `sprintId` on table `Task` required. This step will fail if there are existing NULL values in that column.
  - The required column `id` was added to the `TeamMember` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - Added the required column `role` to the `TeamMember` table without a default value. This is not possible if the table is not empty.
  - Added the required column `track` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `projectAssignmentId` to the `WikiPage` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `content` on the `WikiPage` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Track" AS ENUM ('SoftwareDev', 'UIUXDesign', 'DataAnalysis', 'ProductManagement');

-- CreateEnum
CREATE TYPE "TeamMemberRole" AS ENUM ('ScrumMaster', 'TechLead', 'Developer', 'JuniorDev', 'ClientLiaison');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('Active', 'Completed', 'Paused');

-- CreateEnum
CREATE TYPE "MeetingType" AS ENUM ('SprintKickoff', 'ClientMeeting', 'Standup', 'MentorSession', 'DemoDay');

-- CreateEnum
CREATE TYPE "CompanyPlan" AS ENUM ('Free', 'Paid', 'Premium');

-- CreateEnum
CREATE TYPE "HireRequestStatus" AS ENUM ('Pending', 'Accepted', 'Rejected');

-- AlterEnum
BEGIN;
CREATE TYPE "SprintStatus_new" AS ENUM ('Planning', 'Active', 'Review', 'Done');
ALTER TABLE "Sprint" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Sprint" ALTER COLUMN "status" TYPE "SprintStatus_new" USING ("status"::text::"SprintStatus_new");
ALTER TYPE "SprintStatus" RENAME TO "SprintStatus_old";
ALTER TYPE "SprintStatus_new" RENAME TO "SprintStatus";
DROP TYPE "SprintStatus_old";
ALTER TABLE "Sprint" ALTER COLUMN "status" SET DEFAULT 'Planning';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "TaskStatus_new" AS ENUM ('Todo', 'InProgress', 'InReview', 'Done');
ALTER TABLE "Task" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Task" ALTER COLUMN "status" TYPE "TaskStatus_new" USING ("status"::text::"TaskStatus_new");
ALTER TYPE "TaskStatus" RENAME TO "TaskStatus_old";
ALTER TYPE "TaskStatus_new" RENAME TO "TaskStatus";
DROP TYPE "TaskStatus_old";
ALTER TABLE "Task" ALTER COLUMN "status" SET DEFAULT 'Todo';
COMMIT;

-- DropForeignKey
ALTER TABLE "Project" DROP CONSTRAINT "Project_ownerId_fkey";

-- DropForeignKey
ALTER TABLE "Project" DROP CONSTRAINT "Project_teamId_fkey";

-- DropForeignKey
ALTER TABLE "Sprint" DROP CONSTRAINT "Sprint_projectId_fkey";

-- DropForeignKey
ALTER TABLE "StandupPost" DROP CONSTRAINT "StandupPost_teamId_fkey";

-- DropForeignKey
ALTER TABLE "StandupPost" DROP CONSTRAINT "StandupPost_userId_fkey";

-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_parentId_fkey";

-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_projectId_fkey";

-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_reporterId_fkey";

-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_sprintId_fkey";

-- DropForeignKey
ALTER TABLE "Team" DROP CONSTRAINT "Team_ownerId_fkey";

-- DropForeignKey
ALTER TABLE "TeamMember" DROP CONSTRAINT "TeamMember_teamId_fkey";

-- DropForeignKey
ALTER TABLE "TeamMember" DROP CONSTRAINT "TeamMember_userId_fkey";

-- DropForeignKey
ALTER TABLE "WikiPage" DROP CONSTRAINT "WikiPage_authorId_fkey";

-- DropForeignKey
ALTER TABLE "WikiPage" DROP CONSTRAINT "WikiPage_lastEditorId_fkey";

-- DropForeignKey
ALTER TABLE "WikiPage" DROP CONSTRAINT "WikiPage_parentId_fkey";

-- DropForeignKey
ALTER TABLE "WikiPage" DROP CONSTRAINT "WikiPage_projectId_fkey";

-- DropIndex
DROP INDEX "Project_teamId_slug_key";

-- DropIndex
DROP INDEX "Team_slug_key";

-- DropIndex
DROP INDEX "WikiPage_projectId_slug_key";

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "endDate",
DROP COLUMN "name",
DROP COLUMN "ownerId",
DROP COLUMN "slug",
DROP COLUMN "startDate",
DROP COLUMN "status",
DROP COLUMN "teamId",
DROP COLUMN "updatedAt",
ADD COLUMN     "durationSprints" INTEGER NOT NULL,
ADD COLUMN     "level" INTEGER NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "track" "Track" NOT NULL,
ALTER COLUMN "description" SET NOT NULL;

-- AlterTable
ALTER TABLE "Sprint" DROP COLUMN "createdAt",
DROP COLUMN "goal",
DROP COLUMN "name",
DROP COLUMN "projectId",
DROP COLUMN "updatedAt",
DROP COLUMN "velocity",
ADD COLUMN     "number" INTEGER NOT NULL,
ADD COLUMN     "projectAssignmentId" TEXT NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'Planning';

-- AlterTable
ALTER TABLE "StandupPost" DROP COLUMN "blockers",
DROP COLUMN "mood",
DROP COLUMN "postedAt",
DROP COLUMN "teamId",
DROP COLUMN "today",
DROP COLUMN "yesterday",
ADD COLUMN     "blocked" TEXT,
ADD COLUMN     "doing" TEXT NOT NULL,
ADD COLUMN     "done" TEXT NOT NULL,
ADD COLUMN     "sprintId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Task" DROP COLUMN "description",
DROP COLUMN "dueDate",
DROP COLUMN "parentId",
DROP COLUMN "priority",
DROP COLUMN "projectId",
DROP COLUMN "reporterId",
DROP COLUMN "tags",
DROP COLUMN "type",
DROP COLUMN "updatedAt",
ADD COLUMN     "completedAt" TIMESTAMP(3),
ALTER COLUMN "status" SET DEFAULT 'Todo',
ALTER COLUMN "sprintId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Team" DROP COLUMN "avatarUrl",
DROP COLUMN "description",
DROP COLUMN "ownerId",
DROP COLUMN "slug",
DROP COLUMN "updatedAt",
ADD COLUMN     "projectId" TEXT;

-- AlterTable
ALTER TABLE "TeamMember" DROP CONSTRAINT "TeamMember_pkey",
ADD COLUMN     "id" TEXT NOT NULL,
ADD COLUMN     "role" "TeamMemberRole" NOT NULL,
ADD CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "User" DROP COLUMN "avatarUrl",
DROP COLUMN "role",
DROP COLUMN "updatedAt",
ADD COLUMN     "level" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "track" "Track" NOT NULL,
ADD COLUMN     "xp" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "WikiPage" DROP COLUMN "authorId",
DROP COLUMN "createdAt",
DROP COLUMN "lastEditorId",
DROP COLUMN "parentId",
DROP COLUMN "projectId",
DROP COLUMN "slug",
DROP COLUMN "tags",
DROP COLUMN "version",
ADD COLUMN     "projectAssignmentId" TEXT NOT NULL,
DROP COLUMN "content",
ADD COLUMN     "content" JSONB NOT NULL;

-- DropEnum
DROP TYPE "ProjectStatus";

-- DropEnum
DROP TYPE "TaskPriority";

-- DropEnum
DROP TYPE "TaskType";

-- DropEnum
DROP TYPE "UserRole";

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "plan" "CompanyPlan" NOT NULL DEFAULT 'Free',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HireRequest" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "status" "HireRequestStatus" NOT NULL DEFAULT 'Pending',
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HireRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectAssignment" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "status" "AssignmentStatus" NOT NULL DEFAULT 'Active',
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientMessage" (
    "id" TEXT NOT NULL,
    "projectAssignmentId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Meeting" (
    "id" TEXT NOT NULL,
    "projectAssignmentId" TEXT NOT NULL,
    "roomUrl" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "recordingUrl" TEXT,
    "type" "MeetingType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Meeting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Company_email_key" ON "Company"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Sprint_projectAssignmentId_number_key" ON "Sprint"("projectAssignmentId", "number");

-- CreateIndex
CREATE UNIQUE INDEX "TeamMember_teamId_userId_key" ON "TeamMember"("teamId", "userId");

-- AddForeignKey
ALTER TABLE "HireRequest" ADD CONSTRAINT "HireRequest_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HireRequest" ADD CONSTRAINT "HireRequest_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAssignment" ADD CONSTRAINT "ProjectAssignment_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectAssignment" ADD CONSTRAINT "ProjectAssignment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sprint" ADD CONSTRAINT "Sprint_projectAssignmentId_fkey" FOREIGN KEY ("projectAssignmentId") REFERENCES "ProjectAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_sprintId_fkey" FOREIGN KEY ("sprintId") REFERENCES "Sprint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StandupPost" ADD CONSTRAINT "StandupPost_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StandupPost" ADD CONSTRAINT "StandupPost_sprintId_fkey" FOREIGN KEY ("sprintId") REFERENCES "Sprint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WikiPage" ADD CONSTRAINT "WikiPage_projectAssignmentId_fkey" FOREIGN KEY ("projectAssignmentId") REFERENCES "ProjectAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientMessage" ADD CONSTRAINT "ClientMessage_projectAssignmentId_fkey" FOREIGN KEY ("projectAssignmentId") REFERENCES "ProjectAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meeting" ADD CONSTRAINT "Meeting_projectAssignmentId_fkey" FOREIGN KEY ("projectAssignmentId") REFERENCES "ProjectAssignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
