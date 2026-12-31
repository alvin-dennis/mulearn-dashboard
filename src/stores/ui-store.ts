/**
 * UI Store
 *
 * 📍 src/stores/ui-store.ts
 *
 * Global UI state management using Zustand.
 * Handles sidebar expansion/collapse state with persistence.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  isSidebarExpanded: boolean;
  setSidebarExpanded: (expanded: boolean) => void;
  /** In memory only: the welcome checklist is back after a reload. */
  isChecklistHidden: boolean;
  hideChecklist: () => void;
  resetUI: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isSidebarExpanded: true, // Default to expanded on desktop
      setSidebarExpanded: (expanded) => set({ isSidebarExpanded: expanded }),
      isChecklistHidden: false,
      hideChecklist: () => set({ isChecklistHidden: true }),
      resetUI: () =>
        set({
          isSidebarExpanded: true,
          isChecklistHidden: false,
        }),
    }),
    {
      name: "ui-storage",
      partialize: (state) => ({
        isSidebarExpanded: state.isSidebarExpanded,
      }),
    },
  ),
);
