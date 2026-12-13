import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CardSize = "small" | "large";

interface DisplayStore {
  cardSize: CardSize;
  setCardSize: (cardSize: CardSize) => void;
}

export const useDisplayStore = create<DisplayStore>()(
  persist(
    (set) => ({
      cardSize: "small",
      setCardSize: (cardSize) => set({ cardSize }),
    }),
    {
      name: "umcine-display-settings",
      skipHydration: true,
      storage: typeof window === "undefined" ? undefined : createJSONStorage(() => window.localStorage),
      partialize: (state) => ({ cardSize: state.cardSize }),
    },
  ),
);
