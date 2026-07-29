/**
 * NookFinder Global Theme Consistency Configuration
 * Defines consistent colors for light and dark modes across the app.
 */
export const theme = {
  // Primary colors
  primaryText: "text-teal-700 dark:text-teal-400",
  primaryBg: "bg-teal-700 dark:bg-teal-400",
  primaryBorder: "border-teal-700 dark:border-teal-400",
  primaryBgHover: "hover:bg-teal-800 dark:hover:bg-teal-500",

  // Secondary / Accent colors
  accentBg: "bg-green-700 dark:bg-emerald-500",
  accentBgHover: "hover:bg-green-800 dark:hover:bg-emerald-600",
  accentText: "text-green-750 dark:text-emerald-400",

  // Background and Surfaces
  background: "bg-slate-50 dark:bg-slate-950",
  surface: "bg-white dark:bg-slate-900",
  text: "text-slate-800 dark:text-slate-100",
  textMuted: "text-slate-500 dark:text-slate-400",

  // Borders
  border: "border-slate-200 dark:border-slate-800",

  // Custom utilities
  glassNavbar: "bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200 dark:border-slate-800",
  glassDrawer: "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl",
  input: "bg-slate-100 dark:bg-slate-800 border-none text-slate-800 dark:text-slate-100"
};
