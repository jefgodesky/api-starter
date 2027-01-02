CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	"updated" timestamp with time zone DEFAULT now() NOT NULL,
	"user" uuid NOT NULL,
	"provider" varchar(255) NOT NULL,
	"account" varchar(255) NOT NULL,
	CONSTRAINT "accounts_provider_account_unique" UNIQUE("provider","account")
);
--> statement-breakpoint
CREATE INDEX "accounts_user_index" ON "accounts" ("user");--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_users_id_fkey" FOREIGN KEY ("user") REFERENCES "users"("id") ON DELETE CASCADE;

CREATE TRIGGER accounts_set_updated
    BEFORE UPDATE ON accounts
    FOR EACH ROW EXECUTE FUNCTION set_updated();
