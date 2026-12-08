ALTER TABLE `supabase_config` ADD COLUMN `last_sync_at` integer;
--> statement-breakpoint
ALTER TABLE `supabase_config` ADD COLUMN `last_sync_count` integer;
--> statement-breakpoint
ALTER TABLE `supabase_config` ADD COLUMN `last_sync_status` text;
