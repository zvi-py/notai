import { PromptType } from "@/types/notai";

export interface LivePromptRecord {
  id: string;
  askerId: string;
  askerDisplayName: string;
  type: PromptType;
  content: string;
  status: "queued" | "claimed" | "answered" | "expired";
  claimedById?: string;
  claimedByName?: string;
  answerText?: string;
  answerImageUrl?: string;
  createdAt: number;
  claimedAt?: number;
}

const STORAGE_KEY = "notai_live_queue_v1";
const CHANNEL_NAME = "notai_live_channel_v1";
const EMPTY_QUEUE: LivePromptRecord[] = [];
const SSR_IDENTITY = { id: "tab-ssr", displayName: "SleepyToaster42" };

let cachedRaw: string | null | undefined = undefined;
let cachedQueue: LivePromptRecord[] = EMPTY_QUEUE;
let cachedIdentity: { id: string; displayName: string } | null = null;
const localListeners = new Set<() => void>();

const ADJECTIVES = [
  "Sleepy",
  "Crispy",
  "Velvet",
  "Anxious",
  "Polite",
  "Turbo",
  "Mellow",
  "Spicy",
  "Cozy",
  "Clever",
];
const NOUNS = [
  "Toaster",
  "Waffle",
  "Pigeon",
  "Otter",
  "Bagel",
  "Raccoon",
  "Turnip",
  "Penguin",
  "Crouton",
  "Badger",
];

export function getTabIdentitySnapshot(): { id: string; displayName: string } {
  if (typeof window === "undefined") return SSR_IDENTITY;
  if (cachedIdentity) return cachedIdentity;

  const existing = window.sessionStorage.getItem("notai_tab_identity");
  if (existing) {
    try {
      cachedIdentity = JSON.parse(existing) as {
        id: string;
        displayName: string;
      };
      return cachedIdentity;
    } catch {
      // fall through
    }
  }
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(10 + Math.random() * 89);
  cachedIdentity = {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    displayName: `${adj}${noun}${num}`,
  };
  window.sessionStorage.setItem(
    "notai_tab_identity",
    JSON.stringify(cachedIdentity)
  );
  return cachedIdentity;
}

export function getServerIdentitySnapshot() {
  return SSR_IDENTITY;
}

export function getLiveQueueSnapshot(): LivePromptRecord[] {
  if (typeof window === "undefined") return EMPTY_QUEUE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedQueue;
    cachedRaw = raw;
    if (!raw) {
      cachedQueue = EMPTY_QUEUE;
      return cachedQueue;
    }
    const parsed = JSON.parse(raw) as LivePromptRecord[];
    const cutoff = Date.now() - 15 * 60 * 1000;
    cachedQueue = parsed.filter((p) => p.createdAt > cutoff);
    return cachedQueue;
  } catch {
    return EMPTY_QUEUE;
  }
}

export function getServerLiveQueueSnapshot(): LivePromptRecord[] {
  return EMPTY_QUEUE;
}

function writeLiveQueue(items: LivePromptRecord[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(items);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedQueue = items;
  } catch {
    // ignore storage quota errors
  }
}

function notifyAll(eventType: string, promptId: string) {
  localListeners.forEach((fn) => fn());
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) return;
  try {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type: eventType, promptId, ts: Date.now() });
    ch.close();
  } catch {
    // ignore
  }
}

export function publishPromptToLiveQueue(record: LivePromptRecord) {
  const current = getLiveQueueSnapshot();
  writeLiveQueue([record, ...current]);
  notifyAll("prompt:created", record.id);
}

export function claimLivePrompt(
  promptId: string,
  workerId: string,
  workerName: string
): LivePromptRecord | null {
  const current = getLiveQueueSnapshot();
  let updatedRecord: LivePromptRecord | null = null;
  const next = current.map((item) => {
    if (
      item.id === promptId &&
      item.askerId !== workerId &&
      (item.status === "queued" ||
        (item.status === "claimed" && item.claimedById === workerId))
    ) {
      updatedRecord = {
        ...item,
        status: "claimed",
        claimedById: workerId,
        claimedByName: workerName,
        claimedAt: item.claimedAt ?? Date.now(),
      };
      return updatedRecord;
    }
    return item;
  });
  if (updatedRecord) {
    writeLiveQueue(next);
    notifyAll("prompt:claimed", promptId);
  }
  return updatedRecord;
}

export function answerLivePrompt(
  promptId: string,
  workerId: string,
  workerName: string,
  payload: { text?: string; imageUrl?: string }
): LivePromptRecord | null {
  const current = getLiveQueueSnapshot();
  let updatedRecord: LivePromptRecord | null = null;
  const next = current.map((item) => {
    if (item.id === promptId && item.askerId !== workerId) {
      updatedRecord = {
        ...item,
        status: "answered",
        claimedById: workerId,
        claimedByName: workerName,
        answerText: payload.text,
        answerImageUrl: payload.imageUrl,
      };
      return updatedRecord;
    }
    return item;
  });
  if (updatedRecord) {
    writeLiveQueue(next);
    notifyAll("prompt:answered", promptId);
  }
  return updatedRecord;
}

export function releaseLivePrompt(promptId: string, workerId: string) {
  const current = getLiveQueueSnapshot();
  let changed = false;
  const next = current.map((item) => {
    if (
      item.id === promptId &&
      item.status === "claimed" &&
      item.claimedById === workerId
    ) {
      changed = true;
      return {
        ...item,
        status: "queued" as const,
        claimedById: undefined,
        claimedByName: undefined,
        claimedAt: undefined,
      };
    }
    return item;
  });
  if (changed) {
    writeLiveQueue(next);
    notifyAll("prompt:released", promptId);
  }
}

export function expireLivePrompt(promptId: string) {
  const current = getLiveQueueSnapshot();
  const next = current.map((item) =>
    item.id === promptId ? { ...item, status: "expired" as const } : item
  );
  writeLiveQueue(next);
  notifyAll("prompt:expired", promptId);
}

export function clearLiveQueue() {
  writeLiveQueue([]);
  notifyAll("queue:cleared", "all");
}

export function subscribeToLiveQueue(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  localListeners.add(onUpdate);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = undefined;
      onUpdate();
    }
  };
  window.addEventListener("storage", handleStorage);

  let ch: BroadcastChannel | null = null;
  if ("BroadcastChannel" in window) {
    ch = new BroadcastChannel(CHANNEL_NAME);
    ch.onmessage = () => {
      cachedRaw = undefined;
      onUpdate();
    };
  }

  return () => {
    localListeners.delete(onUpdate);
    window.removeEventListener("storage", handleStorage);
    ch?.close();
  };
}
