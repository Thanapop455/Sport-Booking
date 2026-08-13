-- DropForeignKey
ALTER TABLE `BookingSlot` DROP FOREIGN KEY `BookingSlot_bookingId_fkey`;

-- DropForeignKey
ALTER TABLE `BookingSlot` DROP FOREIGN KEY `BookingSlot_courtId_fkey`;

-- DropForeignKey
ALTER TABLE `Refund` DROP FOREIGN KEY `Refund_bookingId_fkey`;

-- DropForeignKey
ALTER TABLE `Review` DROP FOREIGN KEY `Review_userId_fkey`;

-- DropIndex
DROP INDEX `BookingSlot_bookingId_idx` ON `BookingSlot`;

-- DropIndex
DROP INDEX `Refund_bookingId_status_idx` ON `Refund`;

-- DropIndex
DROP INDEX `Review_userId_idx` ON `Review`;

-- AlterTable
ALTER TABLE `BranchOperatingHour` DROP COLUMN `isClosed`;

-- AlterTable
ALTER TABLE `Booking` DROP COLUMN `durationMinutes`;

-- AlterTable
ALTER TABLE `Refund` DROP COLUMN `bookingId`;

-- AlterTable
ALTER TABLE `Review` DROP COLUMN `userId`;

-- CreateIndex
CREATE UNIQUE INDEX `Booking_id_courtId_key` ON `Booking`(`id`, `courtId`);

-- CreateIndex
CREATE INDEX `BookingSlot_bookingId_courtId_idx` ON `BookingSlot`(`bookingId`, `courtId`);

-- AddForeignKey
ALTER TABLE `BookingSlot` ADD CONSTRAINT `BookingSlot_bookingId_courtId_fkey` FOREIGN KEY (`bookingId`, `courtId`) REFERENCES `Booking`(`id`, `courtId`) ON DELETE CASCADE ON UPDATE CASCADE;
