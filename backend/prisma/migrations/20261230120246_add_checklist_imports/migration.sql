-- CreateTable
CREATE TABLE "ChecklistImport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "taskIds" JSONB NOT NULL,
    "taskCount" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChecklistImport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ChecklistImport_userId_mode_idx" ON "ChecklistImport"("userId", "mode");

-- CreateIndex
CREATE UNIQUE INDEX "ChecklistImport_userId_messageId_key" ON "ChecklistImport"("userId", "messageId");
