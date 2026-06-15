/**
 * The achievement catalog. Each badge has a stable `key` (stored once per user)
 * and the criteria that earns it. Keeping this in one place lets every module
 * check "did this action earn anything?" consistently.
 */

export interface AchievementDef {
  key: string;
  title: string;
  description: string;
  icon: string; // emoji
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // First steps
  { key: "first_goal", title: "First dream", description: "Created your very first goal.", icon: "🌱" },
  { key: "first_habit", title: "First ritual", description: "Started your first habit.", icon: "🕯️" },
  { key: "first_journal", title: "First page", description: "Wrote your first journal entry.", icon: "📖" },
  { key: "first_mood", title: "First feeling", description: "Logged your first mood.", icon: "🌈" },
  { key: "first_vision", title: "First spark", description: "Added your first dream to the vision board.", icon: "✨" },

  // Goals
  { key: "goal_reached", title: "Dream reached", description: "Completed a goal.", icon: "🏆" },
  { key: "goals_5", title: "Five dreams", description: "Reached five goals.", icon: "🌟" },

  // Habits / streaks
  { key: "streak_7", title: "A full week", description: "Kept a habit going seven days.", icon: "🔥" },
  { key: "streak_30", title: "A whole moon", description: "Kept a habit going thirty days.", icon: "🌙" },

  // Consistency
  { key: "journal_10", title: "Ten pages", description: "Wrote ten journal entries.", icon: "📚" },
  { key: "hydrated", title: "Well of calm", description: "Reached your water goal in a day.", icon: "💧" },
  { key: "mood_week", title: "Tuned in", description: "Logged your mood seven days running.", icon: "🎐" },
];

export function achievementDef(key: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.key === key);
}
