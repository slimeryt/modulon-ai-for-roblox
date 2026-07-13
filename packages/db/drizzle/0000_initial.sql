CREATE TYPE "public"."coaching_mode" AS ENUM('debug', 'review', 'design', 'economy', 'retention', 'general');
CREATE TYPE "public"."message_role" AS ENUM('user', 'assistant', 'system');
CREATE TYPE "public"."model_tier" AS ENUM('fast', 'standard', 'reasoning');
CREATE TYPE "public"."plan" AS ENUM('free', 'creator', 'studio', 'enterprise');
CREATE TYPE "public"."subscription_status" AS ENUM('active', 'canceled', 'past_due');

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "clerk_id" text NOT NULL,
  "email" text NOT NULL,
  "name" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "users_clerk_id_idx" ON "users" ("clerk_id");

CREATE TABLE "models" (
  "id" text PRIMARY KEY NOT NULL,
  "label" text NOT NULL,
  "provider" text NOT NULL,
  "api_model_id" text NOT NULL,
  "tier" "model_tier" NOT NULL,
  "credit_multiplier" integer DEFAULT 1 NOT NULL,
  "min_plan" "plan" DEFAULT 'free' NOT NULL,
  "description" text,
  "enabled" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL
);

CREATE TABLE "subscriptions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "stripe_customer_id" text,
  "stripe_subscription_id" text,
  "plan" "plan" DEFAULT 'free' NOT NULL,
  "status" "subscription_status" DEFAULT 'active' NOT NULL,
  "current_period_end" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "user_preferences" (
  "user_id" uuid PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "default_model_id" text REFERENCES "models"("id"),
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "projects" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "description" text,
  "genre" text,
  "target_audience" text,
  "monetization_model" text,
  "default_model_id" text REFERENCES "models"("id"),
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "projects_user_id_idx" ON "projects" ("user_id");

CREATE TABLE "scripts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "path" text,
  "content" text NOT NULL,
  "language" text DEFAULT 'luau' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "scripts_project_id_idx" ON "scripts" ("project_id");

CREATE TABLE "conversations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE cascade,
  "mode" "coaching_mode" DEFAULT 'general' NOT NULL,
  "model_id" text NOT NULL REFERENCES "models"("id"),
  "title" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "conversations_project_id_idx" ON "conversations" ("project_id");

CREATE TABLE "messages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "conversation_id" uuid NOT NULL REFERENCES "conversations"("id") ON DELETE cascade,
  "role" "message_role" NOT NULL,
  "content" text NOT NULL,
  "token_in" integer,
  "token_out" integer,
  "model_id" text REFERENCES "models"("id"),
  "credits_charged" integer DEFAULT 0,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "messages_conversation_id_idx" ON "messages" ("conversation_id");

CREATE TABLE "usage_limits" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "month" text NOT NULL,
  "messages_used" integer DEFAULT 0 NOT NULL,
  "tokens_used" integer DEFAULT 0 NOT NULL,
  "credits_used" integer DEFAULT 0 NOT NULL
);
CREATE UNIQUE INDEX "usage_limits_user_month_idx" ON "usage_limits" ("user_id", "month");

CREATE TABLE "analytics_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid REFERENCES "users"("id") ON DELETE set null,
  "event" text NOT NULL,
  "metadata" jsonb,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "billing_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "stripe_event_id" text NOT NULL,
  "type" text NOT NULL,
  "payload" jsonb,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

INSERT INTO "models" ("id", "label", "provider", "api_model_id", "tier", "credit_multiplier", "min_plan", "description", "enabled", "sort_order") VALUES
  ('deepseek-chat', 'DeepSeek Flash', 'deepseek', 'deepseek-chat', 'fast', 1, 'free', 'Fast Luau fixes and quick answers', true, 0),
  ('deepseek-reasoner', 'DeepSeek Reasoner', 'deepseek', 'deepseek-reasoner', 'reasoning', 3, 'creator', 'Deep analysis for design, economy, and architecture', true, 1);
