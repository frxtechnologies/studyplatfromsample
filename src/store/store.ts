/**
 * A small persisted store. Screens read with `useApp()` and write only through
 * the functions in `actions.ts`, which is the seam for a real backend later.
 */
import { useSyncExternalStore } from 'react'
import type { AppState } from '@/types'
import { DEFAULT_PREFERENCES, STATE_VERSION, emptyState } from '@/data/defaults'

const KEY = 'parhai.state'

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState()
    const saved = JSON.parse(raw) as AppState
    if (saved.version !== STATE_VERSION) return emptyState()
    return { ...emptyState(), ...saved, preferences: { ...DEFAULT_PREFERENCES, ...saved.preferences } }
  } catch {
    return emptyState()
  }
}

let state: AppState = typeof localStorage === 'undefined' ? emptyState() : load()
const listeners = new Set<() => void>()

function persist() {
  try {
    const out = state.preferences.keepTutorHistory ? state : { ...state, threads: [] }
    localStorage.setItem(KEY, JSON.stringify(out))
  } catch {
    // Storage can be full or blocked; the session still works in memory.
  }
}

export const getState = () => state

export function setState(update: (s: AppState) => AppState) {
  state = update(state)
  persist()
  listeners.forEach((l) => l())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const useApp = () => useSyncExternalStore(subscribe, getState)
