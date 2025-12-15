// src/components/ui/sidebar-context.ts
//
// Central sidebar context used by the shadcn-style sidebar primitives in
// `sidebar.tsx` and legacy consumers like `Header` and `LeftSidebar`.
// NOTE: This file defines *types* and the `useSidebar` hook only – the actual
// provider lives in `sidebar.tsx` and must wrap the app.

import * as React from "react";

// This type is intentionally a superset of what different parts of the app use:
// - `sidebar.tsx` uses: state, open, setOpen, isMobile, openMobile,
//   setOpenMobile, toggleSidebar
// - legacy components (`Header`, `LeftSidebar`) use: isOpen, toggle, close
export type SidebarContext = {
  // Core shadcn-style API
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (value: boolean | ((value: boolean) => boolean)) => void;
  isMobile: boolean;
  openMobile: boolean;
  setOpenMobile: (value: boolean | ((value: boolean) => boolean)) => void;
  toggleSidebar: () => void;

  // Legacy convenience fields used in hand-written components
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
};

export const SidebarContext = React.createContext<SidebarContext | undefined>(undefined);

export function useSidebar(): SidebarContext {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used inside SidebarProvider");
  }
  return ctx;
}
