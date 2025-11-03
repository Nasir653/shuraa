/*
  Warnings:

  - You are about to drop the column `displayOrder` on the `service_categories` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX `service_categories_displayOrder_idx` ON `service_categories`;

-- AlterTable
ALTER TABLE `service_categories` DROP COLUMN `displayOrder`;
