CREATE TABLE "user_consents" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" text NOT NULL,
	"termsAccepted" boolean DEFAULT false NOT NULL,
	"privacyAccepted" boolean DEFAULT false NOT NULL,
	"termsVersion" text NOT NULL,
	"privacyVersion" text NOT NULL,
	"acceptedAt" timestamp DEFAULT now() NOT NULL,
	"consentMethod" text DEFAULT 'google' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_consents" ADD CONSTRAINT "user_consents_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_consents_user_idx" ON "user_consents" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "user_consents_versions_idx" ON "user_consents" USING btree ("termsVersion","privacyVersion");