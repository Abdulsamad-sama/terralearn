"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface SiteBrand {
  siteName: string;
  logoUrl: string | null;
}

const DEFAULT_BRAND: SiteBrand = {
  siteName: "TerraLearn",
  logoUrl: null,
};

const SiteBrandContext = createContext<SiteBrand>(DEFAULT_BRAND);

export function SiteBrandProvider({
  value,
  children,
}: {
  value: SiteBrand;
  children: ReactNode;
}) {
  return <SiteBrandContext.Provider value={value}>{children}</SiteBrandContext.Provider>;
}

export function useSiteBrand(): SiteBrand {
  return useContext(SiteBrandContext);
}

