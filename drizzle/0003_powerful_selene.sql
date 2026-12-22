ALTER TABLE "post" ALTER COLUMN "type" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "brand" ADD COLUMN "theme" jsonb;--> statement-breakpoint
ALTER TABLE "post" ADD COLUMN "template_id" text;--> statement-breakpoint
ALTER TABLE "post" ADD COLUMN "template_version" integer;--> statement-breakpoint
ALTER TABLE "post" ADD COLUMN "document" jsonb;--> statement-breakpoint
ALTER TABLE "post" ADD COLUMN "photos" jsonb;--> statement-breakpoint
ALTER TABLE "post" ADD COLUMN "placement" jsonb;