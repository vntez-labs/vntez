import { create } from "zustand";
import { api } from "@workspace/ui/lib/api-client";
import { toast } from "@workspace/ui/components/toaster";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";
import type { TelegramSubscriber, WorkerHealth } from "./types";

const TELEBOT_API_URL = PUBLIC_CONFIG.urls.telebotApi;
const TELEBOT_HEALTH_ENDPOINT = `${TELEBOT_API_URL.replace(/\/+$/, "")}/health`;

interface TelebotState {
  subscribers: TelegramSubscriber[];
  workerHealth: WorkerHealth;
  isLoading: boolean;
  searchQuery: string;

  // Modals
  isBroadcastOpen: boolean;
  broadcastText: string;
  isSendingBroadcast: boolean;
  broadcastResult: string | null;
  isAddModalOpen: boolean;

  // Actions
  fetchData: () => Promise<void>;
  fetchSubscribers: () => Promise<void>;
  setSearchQuery: (q: string) => void;
  openBroadcastModal: () => void;
  closeBroadcastModal: () => void;
  openAddModal: () => void;
  closeAddModal: () => void;
  setBroadcastText: (text: string) => void;
  sendBroadcast: () => Promise<void>;
  deleteSubscriber: (chatId: number | string) => Promise<void>;
  toggleBlockSubscriber: (chatId: number | string) => void;
}

export const useTelebotStore = create<TelebotState>((set, get) => ({
  subscribers: [],
  workerHealth: {
    status: "loading",
    checkedAt: null,
    endpoint: TELEBOT_HEALTH_ENDPOINT,
  },
  isLoading: true,
  searchQuery: "",

  isBroadcastOpen: false,
  broadcastText: "",
  isSendingBroadcast: false,
  broadcastResult: null,
  isAddModalOpen: false,

  fetchSubscribers: async () => {
    try {
      const res = await api.get<{ success: boolean; subscribers: TelegramSubscriber[] }>(
        "/api/telebot/subscribers"
      );
      if (res.success && Array.isArray(res.subscribers)) {
        set({ subscribers: res.subscribers });
      }
    } catch (err) {
      console.warn("Error loading subscribers:", err);
    }
  },

  fetchData: async () => {
    const previousHealth = get().workerHealth;
    set({
      isLoading: true,
      workerHealth: { ...previousHealth, status: "loading", message: undefined },
    });
    try {
      await Promise.all([
        // Check the worker through this Console's server to avoid browser CORS failures.
        api
          .get<WorkerHealth>("/api/telebot/health", { silent: true })
          .then((health) => {
            set({ workerHealth: health });
          })
          .catch((err: unknown) => {
            const hasConfirmedHealth =
              Boolean(previousHealth.checkedAt) &&
              ["healthy", "stale"].includes(previousHealth.status);
            const message =
              err instanceof Error ? err.message : "Health check failed";
            set({
              workerHealth: {
                ...previousHealth,
                status: hasConfirmedHealth ? "stale" : "failed",
                message,
                httpStatus:
                  typeof err === "object" && err !== null && "status" in err
                    ? Number(err.status)
                    : undefined,
              },
            });
          }),

        // 2. Fetch subscribers from database API
        get().fetchSubscribers(),
      ]);
    } finally {
      set({ isLoading: false });
    }
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  openBroadcastModal: () => set({ isBroadcastOpen: true, broadcastText: "", broadcastResult: null }),
  closeBroadcastModal: () => set({ isBroadcastOpen: false }),
  openAddModal: () => set({ isAddModalOpen: true }),
  closeAddModal: () => set({ isAddModalOpen: false }),
  setBroadcastText: (broadcastText) => set({ broadcastText }),

  sendBroadcast: async () => {
    const { broadcastText, subscribers } = get();
    if (!broadcastText.trim()) return;

    set({ isSendingBroadcast: true, broadcastResult: null });

    const activeChatIds = subscribers
      .filter((s) => s.status === "active")
      .map((s) => s.chat_id);

    if (activeChatIds.length === 0) {
      const message = "No active subscribers are available for this broadcast.";
      set({ isSendingBroadcast: false, broadcastResult: message });
      toast.error(message);
      return;
    }

    try {
      await api.post(`${TELEBOT_API_URL}/api/broadcast`, {
        chat_ids: activeChatIds,
        text: broadcastText,
      });

      set({
        isSendingBroadcast: false,
        broadcastResult: `Notification sent via Telegram successfully!`,
      });
      toast.success("Notification sent via Telegram successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send notification";
      set({
        isSendingBroadcast: false,
        broadcastResult: msg,
      });
      toast.error(msg);
    }
  },

  deleteSubscriber: async (chatId) => {
    try {
      await api.delete(`/api/telebot/subscribers?chat_id=${chatId}`);
      toast.success("Subscriber removed from database");
      await get().fetchSubscribers();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to remove subscriber";
      toast.error(msg);
    }
  },

  toggleBlockSubscriber: (chatId) => {
    const updated = get().subscribers.map((s) => {
      if (s.chat_id === chatId) {
        return {
          ...s,
          status: (s.status === "active" ? "blocked" : "active") as "active" | "blocked",
        };
      }
      return s;
    });
    set({ subscribers: updated });
  },
}));
