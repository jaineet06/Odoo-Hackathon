-- AlterTable
ALTER TABLE "PackingItem" ADD COLUMN     "subCategory" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "city" TEXT,
ADD COLUMN     "country" TEXT,
ADD COLUMN     "phone" TEXT;
