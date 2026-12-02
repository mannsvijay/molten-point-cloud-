import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/* -------------------------------------------------------------------------- */
/*  Runtime values — mutated every frame, read inside useFrame / rAF loops.   */
/*  Kept outside React so per-frame updates never trigger re-renders.         */
/* -------------------------------------------------------------------------- */

export const STAGES = [
  { key: "liquid", label: "Liquid", code: "01" },
  { key: "fracture", label: "Fracture", code: "02" },
  { key: "galaxy", label: "Orbit", code: "03" },
  { key: "knot", label: "Vortex", code: "04" },
  { key: "portal", label: "Portal", code: "05" },
  { key: "reform", label: "Reform", code: "06" },
] as const;

export const runtime = {
  /** Target stage derived from scroll (0 … STAGES.length-1, fractional between). */
  stageTarget: 0,
  /** Damped stage the scene actually renders. */
  stage: 0,
  /** Overall page progress 0..1 */
  progress: 0,
  /** Lenis scroll velocity (px / frame, signed). */
  scrollVelocity: 0,
  /** Pointer in NDC (-1..1). */
  pointer: { x: 0, y: 0 },
  /** Smoothed pointer speed 0..1 */
  pointerSpeed: 0,
  /** Audio analysis 0..1 */
  audioLevel: 0,
  audioKick: 0,
  /** Set to true when the WebGL scene has rendered its first frame. */
  sceneReady: false,
};

export function stageIndex(stage: number) {
  return Math.min(STAGES.length - 1, Math.max(0, Math.round(stage)));
}

/* -------------------------------------------------------------------------- */
/*  UI store                                                                  */
/* -------------------------------------------------------------------------- */

export type Pass = {
  id: string;
  tierId: string;
  tierName: string;
  holder: string;
  email: string;
  quantity: number;
  total: number;
  createdAt: number;
};

type UIState = {
  loaded: boolean;
  setLoaded: (v: boolean) => void;

  activeStage: number;
  setActiveStage: (v: number) => void;

  soundOn: boolean;
  setSoundOn: (v: boolean) => void;

  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;

  checkoutTier: string | null;
  openCheckout: (tierId: string) => void;
  closeCheckout: () => void;

  passesOpen: boolean;
  setPassesOpen: (v: boolean) => void;

  passes: Pass[];
  addPass: (p: Pass) => void;
  removePass: (id: string) => void;

  subscribed: string | null;
  setSubscribed: (email: string) => void;

  favorites: string[];
  toggleFavorite: (artistId: string) => void;
};

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      loaded: false,
      setLoaded: (v) => set({ loaded: v }),

      activeStage: 0,
      setActiveStage: (v) => set({ activeStage: v }),

      soundOn: false,
      setSoundOn: (v) => set({ soundOn: v }),

      menuOpen: false,
      setMenuOpen: (v) => set({ menuOpen: v }),

      checkoutTier: null,
      openCheckout: (tierId) => set({ checkoutTier: tierId, passesOpen: false, menuOpen: false }),
      closeCheckout: () => set({ checkoutTier: null }),

      passesOpen: false,
      setPassesOpen: (v) => set({ passesOpen: v, menuOpen: false }),

      passes: [],
      addPass: (p) => set((s) => ({ passes: [p, ...s.passes] })),
      removePass: (id) => set((s) => ({ passes: s.passes.filter((p) => p.id !== id) })),

      subscribed: null,
      setSubscribed: (email) => set({ subscribed: email }),

      favorites: [],
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
        })),
    }),
    {
      name: "chromatic-flux",
      storage: createJSONStorage(() => localStorage),
      // Only persist what should survive a reload.
      partialize: (s) => ({ passes: s.passes, subscribed: s.subscribed, favorites: s.favorites }),
      skipHydration: true,
    },
  ),
);
