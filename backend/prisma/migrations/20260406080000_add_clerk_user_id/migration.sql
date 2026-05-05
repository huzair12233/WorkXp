-- Drop the password column (Clerk owns auth now)
ALTER TABLE "User" DROP COLUMN IF EXISTS "password";

-- Add clerkUserId
ALTER TABLE "User" ADD COLUMN "clerkUserId" TEXT;

-- Back-fill any existing rows (none in dev, but safe for deploy)
UPDATE "User" SET "clerkUserId" = id WHERE "clerkUserId" IS NULL;

-- Make it required and unique
ALTER TABLE "User" ALTER COLUMN "clerkUserId" SET NOT NULL;
CREATE UNIQUE INDEX "User_clerkUserId_key" ON "User"("clerkUserId");
