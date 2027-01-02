CREATE TABLE `match_scores` (
	`match_id` text NOT NULL,
	`team_code` text NOT NULL,
	`is_bat_first` integer DEFAULT false NOT NULL,
	`is_winner` integer DEFAULT false NOT NULL,
	`runs` integer DEFAULT 0 NOT NULL,
	`balls` integer DEFAULT 0 NOT NULL,
	`max_balls` integer NOT NULL,
	`wickets` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`match_id`, `team_code`),
	FOREIGN KEY (`match_id`) REFERENCES `matches`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_code`) REFERENCES `teams`(`code`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "match_score_runs_check" CHECK("match_scores"."runs" >= 0),
	CONSTRAINT "match_score_balls_check" CHECK("match_scores"."balls" BETWEEN 0 AND "match_scores"."max_balls"),
	CONSTRAINT "match_score_wickets_check" CHECK("match_scores"."wickets" BETWEEN 0 AND 10)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `match_scores_one_batted_first_uq` ON `match_scores` (`match_id`) WHERE "match_scores"."is_bat_first" = 1;--> statement-breakpoint
CREATE UNIQUE INDEX `match_scores_one_winner_uq` ON `match_scores` (`match_id`) WHERE "match_scores"."is_winner" = 1;--> statement-breakpoint
CREATE TABLE `matches` (
	`id` text PRIMARY KEY NOT NULL,
	`number` integer NOT NULL,
	`tournament_id` text NOT NULL,
	`team1_code` text,
	`team2_code` text,
	`date` text NOT NULL,
	`time` text NOT NULL,
	`venue` text NOT NULL,
	`min_bet_amt` integer NOT NULL,
	`is_double_played` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'scheduled' NOT NULL,
	`type` text DEFAULT 'league' NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team1_code`) REFERENCES `teams`(`code`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`team2_code`) REFERENCES `teams`(`code`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "matches_min_bet_positive" CHECK("matches"."min_bet_amt" > 0),
	CONSTRAINT "match_status_check" CHECK("status" IN ('scheduled', 'completed', 'abandoned', 'live')),
	CONSTRAINT "match_type_check" CHECK("type" IN ('league', 'qualifier1', 'qualifier2', 'eliminator', 'final')),
	CONSTRAINT "match_distinct_teams_check" CHECK("matches"."team1_code" IS NULL OR "matches"."team2_code" IS NULL OR "matches"."team1_code" <> "matches"."team2_code")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `matches_tournament_number_uq` ON `matches` (`tournament_id`,`number`);--> statement-breakpoint
CREATE INDEX `matches_tournament_status_idx` ON `matches` (`tournament_id`,`status`);--> statement-breakpoint
CREATE TABLE `predictions` (
	`match_id` text,
	`user_id` text NOT NULL,
	`selected_team_code` text,
	`tournament_id` text NOT NULL,
	`is_double` integer DEFAULT false NOT NULL,
	`is_settled` integer DEFAULT false NOT NULL,
	`stake` integer DEFAULT 0 NOT NULL,
	`earnings` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	PRIMARY KEY(`match_id`, `user_id`),
	FOREIGN KEY (`match_id`) REFERENCES `matches`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`selected_team_code`) REFERENCES `teams`(`code`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "prediction_amt_check" CHECK("predictions"."stake" >= 0)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`user_id` text NOT NULL,
	`tournament_id` text NOT NULL,
	`doubles` integer DEFAULT 5 NOT NULL,
	`balance` integer DEFAULT 0 NOT NULL,
	`is_paid` integer DEFAULT false NOT NULL,
	PRIMARY KEY(`tournament_id`, `user_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `team_standings` (
	`tournament_id` text NOT NULL,
	`team_code` text NOT NULL,
	`group_name` text,
	`played` integer DEFAULT 0 NOT NULL,
	`won` integer DEFAULT 0 NOT NULL,
	`lost` integer DEFAULT 0 NOT NULL,
	`no_result` integer DEFAULT 0 NOT NULL,
	`points` integer DEFAULT 0 NOT NULL,
	`runs_scored` integer DEFAULT 0 NOT NULL,
	`balls_faced` integer DEFAULT 0 NOT NULL,
	`runs_against` integer DEFAULT 0 NOT NULL,
	`balls_bowled` integer DEFAULT 0 NOT NULL,
	`net_run_rate` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`tournament_id`, `team_code`),
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_code`) REFERENCES `teams`(`code`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "standings_counts_non_negative" CHECK("team_standings"."played" >= 0 AND "team_standings"."won" >= 0 AND "team_standings"."lost" >= 0  AND "team_standings"."no_result" >= 0 AND "team_standings"."points" >= 0),
	CONSTRAINT "standings_played_matches_sum" CHECK("team_standings"."played" = "team_standings"."won" + "team_standings"."lost"  + "team_standings"."no_result"),
	CONSTRAINT "standings_nrr_totals_non_negative" CHECK("team_standings"."runs_scored" >= 0 AND "team_standings"."balls_faced" >= 0 AND "team_standings"."runs_against" >= 0 AND "team_standings"."balls_bowled" >= 0)
);
--> statement-breakpoint
CREATE INDEX `team_standings_sort_idx` ON `team_standings` (`tournament_id`,`group_name`,`points`,`net_run_rate`);--> statement-breakpoint
CREATE TABLE `teams` (
	`code` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT "team_code_check" CHECK("code" IN ('CSK', 'RCB', 'RR', 'SRH', 'PBKS', 'MI', 'DC', 'KKR', 'LSG', 'GT'))
);
--> statement-breakpoint
CREATE TABLE `tournament_teams` (
	`tournament_id` text NOT NULL,
	`team_code` text NOT NULL,
	PRIMARY KEY(`tournament_id`, `team_code`),
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_code`) REFERENCES `teams`(`code`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `tournaments` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`season` integer NOT NULL,
	`is_active` integer DEFAULT false NOT NULL,
	CONSTRAINT "tournament_code_check" CHECK("code" IN ('IPL', 'WC', 'BBL'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tournaments_one_active_uq` ON `tournaments` (`is_active`) WHERE "tournaments"."is_active" = 1;--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`image_url` text,
	`is_admin` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()*1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);