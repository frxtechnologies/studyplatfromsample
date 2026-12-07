import type { AppState, Preferences, Profile } from '@/types'

export const STATE_VERSION = 1

export const DEFAULT_PREFERENCES: Preferences = {
  appearance: 'light',
  largeReading: false,
  reduceMotion: false,
  dailyMinutes: 60,
  studyDays: [1, 2, 3, 4, 5, 6],
  studyTime: 'afternoon',
  showTimer: true,
  selfMarking: true,
  notifyStudy: true,
  notifyExams: true,
  notifyInsights: true,
  keepTutorHistory: true,
}

export const EMPTY_PROFILE: Profile = {
  firstName: '',
  lastName: '',
  email: '',
  school: '',
  level: 'o-level',
  examSeries: '',
}

export const emptyState = (): AppState => ({
  version: STATE_VERSION,
  onboarded: false,
  isDemo: false,
  profile: { ...EMPTY_PROFILE },
  preferences: { ...DEFAULT_PREFERENCES },
  subjects: [],
  topicStats: {},
  skillStats: {
    recall: { earned: 0, available: 0 },
    method: { earned: 0, available: 0 },
    application: { earned: 0, available: 0 },
    explanation: { earned: 0, available: 0 },
  },
  activity: {},
  sessions: [],
  targets: [],
  practice: null,
  history: [],
  reports: [],
  paperLog: [],
  threads: [],
  savedResources: [],
  readNotifications: [],
})
