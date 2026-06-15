/**
 * Database types for Aurelia.
 * Hand-maintained to mirror supabase/schema.sql. Keep in sync when the
 * schema changes. Used to type the Supabase client across the app.
 */

export type Priority = "low" | "medium" | "high";
export type GoalStatus = "active" | "completed" | "archived";
export type Frequency = "daily" | "weekly" | "custom";
export type Recurrence = "daily" | "weekly" | "monthly" | "yearly";
export type NotificationType =
  | "goal"
  | "habit"
  | "water"
  | "event"
  | "achievement"
  | "system";
export type SkyOverride = "dawn" | "day" | "dusk" | "night";

export interface Profile {
  id: string;
  display_name: string | null;
  greeting_name: string | null;
  avatar_path: string | null;
  sky_override: SkyOverride | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string | null;
  priority: Priority;
  progress: number;
  deadline: string | null;
  image_path: string | null;
  notes: string | null;
  status: GoalStatus;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GoalMilestone {
  id: string;
  goal_id: string;
  user_id: string;
  title: string;
  is_done: boolean;
  position: number;
  created_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  emoji: string | null;
  color: string | null;
  frequency: Frequency;
  target_days: number[];
  target_count: number;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  log_date: string;
  count: number;
  created_at: string;
}

export interface TimetableEntry {
  id: string;
  user_id: string;
  title: string;
  category: string | null;
  color: string | null;
  day_of_week: number;
  start_time: string;
  end_time: string;
  location: string | null;
  notes: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string | null;
  color: string | null;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  recurrence: Recurrence | null;
  reminder_minutes: number | null;
  created_at: string;
  updated_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  title: string | null;
  body: string;
  tags: string[];
  mood: number | null;
  image_paths: string[];
  entry_date: string;
  created_at: string;
  updated_at: string;
}

export interface MoodLog {
  id: string;
  user_id: string;
  mood: number;
  note: string | null;
  logged_at: string;
  log_date: string;
  created_at: string;
}

export interface WaterSettings {
  user_id: string;
  daily_goal_ml: number;
  glass_size_ml: number;
  updated_at: string;
}

export interface WaterLog {
  id: string;
  user_id: string;
  amount_ml: number;
  log_date: string;
  logged_at: string;
}

export interface VisionBoardItem {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  collection: string | null;
  image_path: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string | null;
  body: string;
  category: string | null;
  color: string | null;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  key: string;
  title: string;
  description: string | null;
  icon: string | null;
  earned_at: string;
}

export interface NotificationSettings {
  user_id: string;
  browser_enabled: boolean;
  goal_reminders: boolean;
  habit_reminders: boolean;
  water_reminders: boolean;
  event_reminders: boolean;
  achievement_alerts: boolean;
  quiet_start: string | null;
  quiet_end: string | null;
  reminder_frequency_min: number;
  updated_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}
