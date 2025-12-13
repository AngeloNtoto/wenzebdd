"use client"

import { useState, useEffect } from "react"

export type ViewMode = "grid" | "list"

const VIEW_MODE_KEY = "product-view-mode"

export function useViewMode(defaultView: ViewMode = "grid"): [ViewMode, (view: ViewMode) => void] {
  const [viewMode, setViewMode] = useState<ViewMode>(defaultView)

  useEffect(() => {
    // Charger la préférence depuis localStorage au montage
    const savedView = localStorage.getItem(VIEW_MODE_KEY) as ViewMode | null
    if (savedView === "grid" || savedView === "list") {
      setViewMode(savedView)
    }
  }, [])

  const updateViewMode = (view: ViewMode) => {
    setViewMode(view)
    localStorage.setItem(VIEW_MODE_KEY, view)
  }

  return [viewMode, updateViewMode]
}
