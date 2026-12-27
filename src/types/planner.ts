export type Block = 'Morning' | 'Afternoon' | 'Evening' | 'Unscheduled';
export type Priority = 'High' | 'Medium' | 'Low';
export type Repeat = 'none' | 'daily' | 'weekly';
export type ThemeMode = 'auto' | 'day' | 'night';
export type Tab = 'pets' | 'calendar' | 'notes' | 'timer' | 'settings' | 'home' | 'planner' | 'goals' | 'calm' | 'reminders';
export interface Task { id: string; title: string; date: string; block: Block; priority: Priority; done: boolean; top: boolean; goalId: string; started?: boolean }
export interface Milestone { id: string; title: string; done: boolean }
export interface Goal { id: string; title: string; period: 'weekly' | 'monthly'; milestones: Milestone[] }
export interface Reminder { id: string; title: string; due: string; repeat: Repeat; done: boolean; notified: boolean }
export interface Notes { gratitude: string; dump: string }
export interface PlannerData { version: 1; tasks: Task[]; goals: Goal[]; reminders: Reminder[]; notes: Notes; theme: ThemeMode; quick?: Milestone[]; name?: string; textSize?: number; font?: string; exam?: Exam; rewards?: Rewards }
export interface Exam { title: string; date: string }
/** keys: items already rewarded. days: things finished on each date. */
export interface Rewards { keys: string[]; days: Record<string, number> }
export type Update = (fn: (d: PlannerData) => PlannerData) => void;
export interface ViewProps { data: PlannerData; update: Update }
