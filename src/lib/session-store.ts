import { INITIAL_CHAT_THREADS, INITIAL_USER_PROFILE } from "@/lib/mock-data";
import { ChatThread, UserProfile } from "@/types/notai";

/**
 * Per-tab session state store backed by sessionStorage and useSyncExternalStore.
 * Keeps credits, bot rank, streak, and chat threads persistent across page reloads
 * while isolating separate browser tabs so Tab 1 and Tab 2 act as different users.
 */
export interface TabSessionState {
  profile: UserProfile;
  threads: ChatThread[];
  streak: number;
  bestStreak: number;
}

const SESSION_KEY = "notai_tab_state_v1";

const DEFAULT_STATE: TabSessionState = {
  profile: INITIAL_USER_PROFILE,
  threads: INITIAL_CHAT_THREADS,
  streak: 0,
  bestStreak: 0,
};

let cachedRaw: string | null | undefined = undefined;
let cachedState: TabSessionState = DEFAULT_STATE;
const listeners = new Set<() => void>();

export function getTabStateSnapshot(): TabSessionState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = DEFAULT_STATE;
      return cachedState;
    }
    cachedState = JSON.parse(raw) as TabSessionState;
    return cachedState;
  } catch {
    return DEFAULT_STATE;
  }
}

export function getServerTabStateSnapshot(): TabSessionState {
  return DEFAULT_STATE;
}

export function updateTabState(
  updater: (prev: TabSessionState) => TabSessionState
) {
  const prev = getTabStateSnapshot();
  const next = updater(prev);
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(next);
      window.sessionStorage.setItem(SESSION_KEY, serialized);
      cachedRaw = serialized;
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn());
}

export function resetTabState() {
  updateTabState(() => DEFAULT_STATE);
}

export function subscribeTabState(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
