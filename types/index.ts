export type UserRole = 'child' | 'parent' | 'admin'
export type EmotionType = 'calm' | 'happy' | 'anxious' | 'sad' | 'angry' | 'tired'
export type SoundCategory = 'rain' | 'ocean' | 'white_noise' | 'brown_noise' | 'forest'
export type RoutineType = 'morning' | 'school' | 'bath' | 'sleep'

export interface Profile {
  id: string
  user_id: string
  full_name: string
  avatar_url?: string
  role: UserRole
  favorite_sound?: SoundCategory
  parent_id?: string
  created_at: string
  updated_at: string
}

export interface Sound {
  id: string
  name: string
  category: SoundCategory
  file_url: string
  emoji: string
  color: string
}

export interface EmotionLog {
  id: string
  child_id: string
  emotion: EmotionType
  note?: string
  sound_played?: SoundCategory
  created_at: string
}

export interface SoundSession {
  id: string
  child_id: string
  sound_category: SoundCategory
  duration_seconds: number
  triggered_by: 'manual' | 'emergency'
  created_at: string
}

export interface Routine {
  id: string
  type: RoutineType
  name: string
  steps: RoutineStep[]
}

export interface RoutineStep {
  id: string
  order: number
  title: string
  pictogram: string
  duration_minutes?: number
}

export interface RoutineProgress {
  id: string
  child_id: string
  routine_type: RoutineType
  completed_steps: number[]
  completed_at?: string
  created_at: string
}
