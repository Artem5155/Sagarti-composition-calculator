-- Add required element name with a temporary default for existing rows.
ALTER TABLE "CompositionElement" ADD COLUMN "name" TEXT;

UPDATE "CompositionElement"
SET "name" = "label"
WHERE "name" IS NULL;

ALTER TABLE "CompositionElement" ALTER COLUMN "name" SET NOT NULL;

-- Create mount points and copy the previous per-element offset into one point per element.
CREATE TABLE "ElementMountPoint" (
    "id" TEXT NOT NULL,
    "elementId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "offsetFromProjectHeightMm" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ElementMountPoint_pkey" PRIMARY KEY ("id")
);

INSERT INTO "ElementMountPoint" (
    "id",
    "elementId",
    "label",
    "offsetFromProjectHeightMm",
    "sortOrder",
    "createdAt",
    "updatedAt"
)
SELECT
    'mp_' || "id",
    "id",
    "label",
    "offsetFromProjectHeightMm",
    0,
    "createdAt",
    "updatedAt"
FROM "CompositionElement";

ALTER TABLE "CompositionElement" DROP COLUMN "offsetFromProjectHeightMm";

CREATE INDEX "ElementMountPoint_elementId_sortOrder_idx" ON "ElementMountPoint"("elementId", "sortOrder");
CREATE UNIQUE INDEX "ElementMountPoint_elementId_label_key" ON "ElementMountPoint"("elementId", "label");

ALTER TABLE "ElementMountPoint" ADD CONSTRAINT "ElementMountPoint_elementId_fkey"
FOREIGN KEY ("elementId") REFERENCES "CompositionElement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
