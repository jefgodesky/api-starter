CREATE TABLE "widgets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"updated" timestamp with time zone DEFAULT now() NOT NULL,
	"title" varchar(255) DEFAULT 'Untitled' NOT NULL,
	"slug" varchar(255) UNIQUE,
	"description" text
);

CREATE TRIGGER widgets_set_updated
    BEFORE UPDATE ON widgets
    FOR EACH ROW EXECUTE FUNCTION set_updated();
