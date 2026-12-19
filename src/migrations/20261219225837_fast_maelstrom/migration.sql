CREATE TABLE "widgets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"permissions" char(2) DEFAULT '64' NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"updated" timestamp with time zone DEFAULT now() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" text
);

CREATE TRIGGER gadgets_set_updated
    BEFORE UPDATE ON widgets
    FOR EACH ROW EXECUTE FUNCTION set_updated();
