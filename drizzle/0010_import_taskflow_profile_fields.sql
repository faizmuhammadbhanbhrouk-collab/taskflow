ALTER TABLE `students` ADD COLUMN `imported_completed` integer;
--> statement-breakpoint
ALTER TABLE `students` ADD COLUMN `imported_percentage` integer;
--> statement-breakpoint
ALTER TABLE `students` ADD COLUMN `is_exempt` integer DEFAULT 0 NOT NULL;
