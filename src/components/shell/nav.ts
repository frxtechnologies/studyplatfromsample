import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardCheck,
  Files,
  House,
  Library,
  MessageSquareText,
  PenLine,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export const PRIMARY_NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/subjects', label: 'My Subjects', icon: BookOpen },
  { to: '/tutor', label: 'AI Tutor', icon: MessageSquareText },
  { to: '/past-papers', label: 'Past Papers', icon: Files },
  { to: '/practice', label: 'Practice', icon: PenLine },
  { to: '/paper-checker', label: 'Paper Checker', icon: ClipboardCheck },
  { to: '/progress', label: 'My Progress', icon: ChartNoAxesColumn },
]

export const SECONDARY_NAV: NavItem[] = [
  { to: '/planner', label: 'Study Planner', icon: CalendarDays },
  { to: '/resources', label: 'Resources', icon: Library },
]

export const SETTINGS_NAV: NavItem = { to: '/settings', label: 'Settings', icon: Settings }

export const ALL_NAV = [...PRIMARY_NAV, ...SECONDARY_NAV, SETTINGS_NAV]

export const sectionFor = (pathname: string) =>
  ALL_NAV.filter((n) => n.to !== '/').find((n) => pathname.startsWith(n.to)) ?? PRIMARY_NAV[0]
