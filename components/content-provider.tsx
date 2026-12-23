"use client"

import { createContext, useContext } from "react"
import type { Content } from "@/lib/types"

const Context = createContext<Content | null>(null)

export function ContentProvider({ content, children }: { content: Content; children: React.ReactNode }) {
  return <Context.Provider value={content}>{children}</Context.Provider>
}

export function useContent() {
  const content = useContext(Context)
  if (!content) throw new Error("ContentProvider is missing")
  return content
}
