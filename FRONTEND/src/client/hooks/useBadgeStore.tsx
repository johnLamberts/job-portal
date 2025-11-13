import { create } from "zustand";

interface BadgeState {
  afterRegisterBadge: boolean;
  setAfterRegisterBadge: (value: boolean) => void;
}

export const useBadgeStore = create<BadgeState>((set) => ({
  afterRegisterBadge: false,
  setAfterRegisterBadge: (value) => set({ afterRegisterBadge: value }),
}));
