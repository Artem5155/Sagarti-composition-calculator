-- Preserve existing composition images as the card preview during the rename.
ALTER TABLE "Composition" RENAME COLUMN "imageUrl" TO "previewImageUrl";

ALTER TABLE "Composition" ADD COLUMN "drawingImageUrl" TEXT;
