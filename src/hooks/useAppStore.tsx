import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type {
  BuildsSubMode,
  FarmingTodoItem,
  GuidesSubTab,
  Language,
  MainTab,
  MasteryMap,
  MasteryStatus,
  MyTennoSubTab,
  PlayerStateFilter,
  PresetBuild,
  PresetBuildVariant,
  ResourceGuide,
  SavedBuild,
  ThemeMode,
  ToolsSubTab,
} from '../types/warframe'
import { decodeBuildFromParam } from '../utils/shareCodec'
import { buildRouteQueryString, parseInitialRouteFromSearch, syncDocumentSeo } from '../utils/seo'
import { decodeSyncPayload, mergeUserData, type UserSyncState } from '../utils/syncCodec'

const STORAGE_KEYS = {
  lang: 'tenno_hub_lang',
  theme: 'tenno_hub_theme',
  filter: 'tenno_hub_filter',
  farming: 'tenno_hub_farming',
  bookmarks: 'tenno_hub_bookmarks',
  roadmap: 'tenno_hub_roadmap',
  builds: 'tenno_hub_builds',
  mastery: 'tenno_hub_mastery',
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export interface ToastNotification {
  id: number
  message: string
  undoLabel?: string
  onUndo?: () => void
}

export interface SimulatorDraft {
  itemId: string
  itemKind: 'warframe' | 'weapon'
  name: string
  hasPotato: boolean
  auraOrStanceId: string | null
  exilusId: string | null
  slotModIds: (string | null)[]
  slotPolarities: (SavedBuild['slotPolarities'][number])[]
  arcaneIds?: (string | null)[]
  maxStacks?: boolean
  riven?: SavedBuild['riven']
  archonShards?: SavedBuild['archonShards']
  incarnonChoices?: SavedBuild['incarnonChoices']
}

interface AppStoreContextValue {
  lang: Language
  setLang: (lang: Language) => void
  theme: ThemeMode
  toggleTheme: () => void
  activeTab: MainTab
  setActiveTab: (tab: MainTab) => void
  guidesSubTab: GuidesSubTab
  setGuidesSubTab: (sub: GuidesSubTab) => void
  buildsMode: BuildsSubMode
  setBuildsMode: (mode: BuildsSubMode) => void
  toolsSubTab: ToolsSubTab
  setToolsSubTab: (sub: ToolsSubTab) => void
  myTennoSubTab: MyTennoSubTab
  setMyTennoSubTab: (sub: MyTennoSubTab) => void
  focusedId: string | null
  setFocusedId: (id: string | null) => void
  playerFilter: PlayerStateFilter
  setPlayerFilter: (next: PlayerStateFilter) => void
  farmingList: FarmingTodoItem[]
  addResourceToFarm: (res: ResourceGuide) => void
  upsertFarmCounts: (entries: { resource: ResourceGuide; count: number; mode: 'set' | 'add' }[]) => void
  updateFarmCount: (id: string, delta: number) => void
  toggleFarmDone: (id: string) => void
  removeFarmItem: (id: string) => void
  bookmarkedIds: string[]
  toggleBookmark: (id: string) => void
  completedRoadmapIds: string[]
  toggleRoadmapItem: (id: string) => void
  savedBuilds: SavedBuild[]
  saveCustomBuild: (build: Omit<SavedBuild, 'id' | 'updatedAt'>) => void
  deleteSavedBuild: (id: string) => void
  masteryMap: MasteryMap
  setMasteryStatus: (key: string, status: MasteryStatus | null) => void
  bulkSetMasteryStatus: (keys: string[], status: MasteryStatus | null) => void
  simulatorDraft: SimulatorDraft | null
  setSimulatorDraft: (draft: SimulatorDraft | null) => void
  openPresetInSimulator: (preset: PresetBuild, variant: PresetBuildVariant) => void
  openSavedBuildInSimulator: (build: SavedBuild) => void
  pendingIncomingSync: UserSyncState | null
  confirmIncomingSync: (mode: 'merge' | 'overwrite') => void
  dismissIncomingSync: () => void
  exportSyncState: () => UserSyncState
  applyImportedSync: (incoming: UserSyncState, mode: 'merge' | 'overwrite') => void
  isSearchOpen: boolean
  setSearchOpen: (open: boolean) => void
  toast: ToastNotification | null
  showToast: (message: string, options?: { undoLabel?: string; onUndo?: () => void }) => void
  dismissToast: () => void
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const initialRoute = typeof window !== 'undefined' ? parseInitialRouteFromSearch(window.location.search) : {}

  const [lang, setLangState] = useState<Language>(() => {
    if (initialRoute.lang) return initialRoute.lang
    try {
      return localStorage.getItem(STORAGE_KEYS.lang) === 'en' ? 'en' : 'zh'
    } catch {
      return 'zh'
    }
  })

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  const [activeTab, setActiveTab] = useState<MainTab>(() => initialRoute.activeTab ?? 'hub')
  const [guidesSubTab, setGuidesSubTab] = useState<GuidesSubTab>(() => initialRoute.guidesSubTab ?? 'resources')
  const [buildsMode, setBuildsMode] = useState<BuildsSubMode>(() => initialRoute.buildsMode ?? 'curated')
  const [toolsSubTab, setToolsSubTab] = useState<ToolsSubTab>(() => initialRoute.toolsSubTab ?? 'elements')
  const [myTennoSubTab, setMyTennoSubTab] = useState<MyTennoSubTab>(() => initialRoute.myTennoSubTab ?? 'overview')
  const [focusedId, setFocusedId] = useState<string | null>(() => initialRoute.focusedId ?? null)
  const [isSearchOpen, setSearchOpen] = useState(false)

  const [playerFilter, setPlayerFilterState] = useState<PlayerStateFilter>(() =>
    readJsonStorage(STORAGE_KEYS.filter, { stage: 'early', party: 'solo', hasLootFrame: false })
  )
  const [farmingList, setFarmingList] = useState<FarmingTodoItem[]>(() =>
    readJsonStorage(STORAGE_KEYS.farming, [])
  )
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.bookmarks, [])
  )
  const [completedRoadmapIds, setCompletedRoadmapIds] = useState<string[]>(() =>
    readJsonStorage(STORAGE_KEYS.roadmap, [])
  )
  const [savedBuilds, setSavedBuilds] = useState<SavedBuild[]>(() =>
    readJsonStorage(STORAGE_KEYS.builds, [])
  )
  const [masteryMap, setMasteryMap] = useState<MasteryMap>(() =>
    readJsonStorage(STORAGE_KEYS.mastery, {})
  )

  const [simulatorDraft, setSimulatorDraft] = useState<SimulatorDraft | null>(null)
  const [pendingIncomingSync, setPendingIncomingSync] = useState<UserSyncState | null>(null)
  const [toast, setToast] = useState<ToastNotification | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const farmingListRef = useRef(farmingList)
  farmingListRef.current = farmingList
  const savedBuildsRef = useRef(savedBuilds)
  savedBuildsRef.current = savedBuilds

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = null
    }
    setToast(null)
  }, [])

  const showToast = useCallback(
    (message: string, options?: { undoLabel?: string; onUndo?: () => void }) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
      const id = Date.now()
      setToast({ id, message, undoLabel: options?.undoLabel, onUndo: options?.onUndo })
      toastTimerRef.current = window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev))
        toastTimerRef.current = null
      }, 4500)
    },
    []
  )

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const setLang = useCallback((next: Language) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEYS.lang, next)
    } catch {}
  }, [])

  const applyThemeMeta = useCallback((next: ThemeMode) => {
    document.documentElement.dataset.theme = next
    const schemeMeta = document.querySelector('meta[name="color-scheme"]')
    if (schemeMeta) schemeMeta.setAttribute('content', next)
    const themeColorMeta = document.querySelector('meta[name="theme-color"]')
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', next === 'light' ? '#f4f6f9' : '#090d16')
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next)
    } catch {}
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark'
      applyThemeMeta(next)
      return next
    })
  }, [applyThemeMeta])

  useEffect(() => {
    applyThemeMeta(theme)
  }, [theme, applyThemeMeta])

  // Persist localStorage slices
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.filter, JSON.stringify(playerFilter))
      localStorage.setItem(STORAGE_KEYS.farming, JSON.stringify(farmingList))
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedIds))
      localStorage.setItem(STORAGE_KEYS.roadmap, JSON.stringify(completedRoadmapIds))
      localStorage.setItem(STORAGE_KEYS.builds, JSON.stringify(savedBuilds))
      localStorage.setItem(STORAGE_KEYS.mastery, JSON.stringify(masteryMap))
    } catch {}
  }, [playerFilter, farmingList, bookmarkedIds, completedRoadmapIds, savedBuilds, masteryMap])

  // Parse URL params (?build= or ?sync=) on mount + Ctrl/Cmd+K listener
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const buildParam = params.get('build')
    if (buildParam) {
      const decoded = decodeBuildFromParam(buildParam)
      if (decoded) {
        setSimulatorDraft(decoded)
        setActiveTab('builds')
        setBuildsMode('simulator')
      }
      window.history.replaceState({}, '', window.location.pathname)
    }

    const syncParam = params.get('sync')
    if (syncParam) {
      const decodedSync = decodeSyncPayload(syncParam)
      if (decodedSync) {
        setPendingIncomingSync(decodedSync)
      }
      window.history.replaceState({}, '', window.location.pathname)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Keep document SEO metadata & clean shareable query URL synced with current view
  useEffect(() => {
    const seoState = {
      lang,
      activeTab,
      guidesSubTab,
      buildsMode,
      toolsSubTab,
      myTennoSubTab,
      focusedId,
    }
    syncDocumentSeo(seoState)
    if (typeof window !== 'undefined') {
      const currentParams = new URLSearchParams(window.location.search)
      if (!currentParams.has('build') && !currentParams.has('sync')) {
        const nextUrl = `${window.location.pathname}${buildRouteQueryString(seoState)}`
        const currentUrl = `${window.location.pathname}${window.location.search}`
        if (nextUrl !== currentUrl) {
          window.history.replaceState({}, '', nextUrl)
        }
      }
    }
  }, [lang, activeTab, guidesSubTab, buildsMode, toolsSubTab, myTennoSubTab, focusedId])

  const setPlayerFilter = useCallback((next: PlayerStateFilter) => {
    setPlayerFilterState(next)
  }, [])

  const addResourceToFarm = useCallback(
    (res: ResourceGuide) => {
      if (farmingListRef.current.some((i) => i.id === res.id)) return
      setFarmingList((prev) => {
        if (prev.some((i) => i.id === res.id)) return prev
        return [
          ...prev,
          {
            id: res.id,
            nameZh: res.name.zh,
            nameEn: res.name.en,
            current: 0,
            target: res.defaultTarget,
            done: false,
          },
        ]
      })
      showToast(
        lang === 'zh' ? `已加入待農清單：${res.name.zh}` : `Added to farm list: ${res.name.en}`
      )
    },
    [lang, showToast]
  )

  const upsertFarmCounts = useCallback(
    (entries: { resource: ResourceGuide; count: number; mode: 'set' | 'add' }[]) => {
      if (entries.length === 0) return
      setFarmingList((prev) => {
        const next = [...prev]
        for (const entry of entries) {
          const safeCount = Math.max(0, Math.round(entry.count))
          const existingIdx = next.findIndex((i) => i.id === entry.resource.id)
          if (existingIdx >= 0) {
            const existing = next[existingIdx]
            const updatedVal =
              entry.mode === 'set' ? safeCount : Math.max(0, existing.current + safeCount)
            next[existingIdx] = {
              ...existing,
              current: updatedVal,
              done: updatedVal >= existing.target,
            }
          } else {
            next.push({
              id: entry.resource.id,
              nameZh: entry.resource.name.zh,
              nameEn: entry.resource.name.en,
              current: safeCount,
              target: entry.resource.defaultTarget,
              done: safeCount >= entry.resource.defaultTarget,
            })
          }
        }
        return next
      })
    },
    []
  )

  const updateFarmCount = useCallback((id: string, delta: number) => {
    setFarmingList((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const nextVal = Math.max(0, item.current + delta)
        return { ...item, current: nextVal, done: nextVal >= item.target }
      })
    )
  }, [])

  const toggleFarmDone = useCallback((id: string) => {
    setFarmingList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    )
  }, [])

  const removeFarmItem = useCallback(
    (id: string) => {
      const idx = farmingListRef.current.findIndex((item) => item.id === id)
      if (idx < 0) return
      const removed = farmingListRef.current[idx]
      setFarmingList((prev) => prev.filter((item) => item.id !== id))
      showToast(
        lang === 'zh'
          ? `已移除「${removed.nameZh}」`
          : `Removed "${removed.nameEn}"`,
        {
          undoLabel: lang === 'zh' ? '復原' : 'Undo',
          onUndo: () => {
            setFarmingList((prev) => {
              if (prev.some((i) => i.id === removed.id)) return prev
              const next = [...prev]
              next.splice(Math.min(idx, next.length), 0, removed)
              return next
            })
          },
        }
      )
    },
    [lang, showToast]
  )

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }, [])

  const toggleRoadmapItem = useCallback((id: string) => {
    setCompletedRoadmapIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }, [])

  const saveCustomBuild = useCallback((build: Omit<SavedBuild, 'id' | 'updatedAt'>) => {
    setSavedBuilds((prev) => [
      { ...build, id: `sb-${Date.now().toString(36)}`, updatedAt: Date.now() },
      ...prev,
    ])
  }, [])

  const deleteSavedBuild = useCallback(
    (id: string) => {
      const idx = savedBuildsRef.current.findIndex((b) => b.id === id)
      if (idx < 0) return
      const removed = savedBuildsRef.current[idx]
      setSavedBuilds((prev) => prev.filter((b) => b.id !== id))
      showToast(
        lang === 'zh' ? `已刪除配卡「${removed.name}」` : `Deleted build "${removed.name}"`,
        {
          undoLabel: lang === 'zh' ? '復原' : 'Undo',
          onUndo: () => {
            setSavedBuilds((prev) => {
              if (prev.some((b) => b.id === removed.id)) return prev
              const next = [...prev]
              next.splice(Math.min(idx, next.length), 0, removed)
              return next
            })
          },
        }
      )
    },
    [lang, showToast]
  )

  const setMasteryStatus = useCallback((key: string, status: MasteryStatus | null) => {
    setMasteryMap((prev) => {
      const next = { ...prev }
      if (!status || prev[key] === status) {
        delete next[key]
      } else {
        next[key] = status
      }
      return next
    })
  }, [])

  const bulkSetMasteryStatus = useCallback((keys: string[], status: MasteryStatus | null) => {
    setMasteryMap((prev) => {
      const next = { ...prev }
      for (const k of keys) {
        if (!status) delete next[k]
        else next[k] = status
      }
      return next
    })
  }, [])

  const openPresetInSimulator = useCallback(
    (preset: PresetBuild, variant: PresetBuildVariant) => {
      setSimulatorDraft({
        itemId: preset.itemId,
        itemKind: preset.itemKind,
        name: `${lang === 'zh' ? preset.name.zh : preset.name.en} (${lang === 'zh' ? variant.label.zh : variant.label.en})`,
        hasPotato: true,
        auraOrStanceId: variant.auraOrStanceId,
        exilusId: variant.exilusId,
        slotModIds: Array.from({ length: 8 }, (_, idx) => variant.modIds[idx] ?? null),
        slotPolarities: Array.from({ length: 8 }, () => null),
      })
      setActiveTab('builds')
      setBuildsMode('simulator')
    },
    [lang]
  )

  const openSavedBuildInSimulator = useCallback((build: SavedBuild) => {
    setSimulatorDraft({
      itemId: build.itemId,
      itemKind: build.itemKind,
      name: build.name,
      hasPotato: build.hasPotato,
      auraOrStanceId: build.auraOrStanceId,
      exilusId: build.exilusId,
      slotModIds: build.slotModIds,
      slotPolarities: build.slotPolarities,
      arcaneIds: build.arcaneIds,
      maxStacks: build.maxStacks,
      riven: build.riven,
      archonShards: build.archonShards,
      incarnonChoices: build.incarnonChoices,
    })
    setActiveTab('builds')
    setBuildsMode('simulator')
  }, [])

  const exportSyncState = useCallback(
    (): UserSyncState => ({
      v: 1,
      lang,
      theme,
      playerFilter,
      farmingList,
      bookmarkedIds,
      completedRoadmapIds,
      savedBuilds,
      masteryMap,
    }),
    [lang, theme, playerFilter, farmingList, bookmarkedIds, completedRoadmapIds, savedBuilds, masteryMap]
  )

  const applyImportedSync = useCallback(
    (incoming: UserSyncState, mode: 'merge' | 'overwrite') => {
      const merged = mergeUserData(exportSyncState(), incoming, mode)
      setPlayerFilterState(merged.playerFilter)
      setFarmingList(merged.farmingList)
      setBookmarkedIds(merged.bookmarkedIds)
      setCompletedRoadmapIds(merged.completedRoadmapIds)
      setSavedBuilds(merged.savedBuilds)
      setMasteryMap(merged.masteryMap ?? {})
      if (mode === 'overwrite') {
        setLang(merged.lang)
        setThemeState(merged.theme)
      }
    },
    [exportSyncState, setLang]
  )

  const confirmIncomingSync = useCallback(
    (mode: 'merge' | 'overwrite') => {
      if (!pendingIncomingSync) return
      applyImportedSync(pendingIncomingSync, mode)
      setPendingIncomingSync(null)
      setActiveTab('my-tenno')
    },
    [pendingIncomingSync, applyImportedSync]
  )

  const dismissIncomingSync = useCallback(() => {
    setPendingIncomingSync(null)
  }, [])

  return (
    <AppStoreContext.Provider
      value={{
        lang,
        setLang,
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        guidesSubTab,
        setGuidesSubTab,
        buildsMode,
        setBuildsMode,
        toolsSubTab,
        setToolsSubTab,
        myTennoSubTab,
        setMyTennoSubTab,
        focusedId,
        setFocusedId,
        playerFilter,
        setPlayerFilter,
        farmingList,
        addResourceToFarm,
        upsertFarmCounts,
        updateFarmCount,
        toggleFarmDone,
        removeFarmItem,
        bookmarkedIds,
        toggleBookmark,
        completedRoadmapIds,
        toggleRoadmapItem,
        savedBuilds,
        saveCustomBuild,
        deleteSavedBuild,
        masteryMap,
        setMasteryStatus,
        bulkSetMasteryStatus,
        simulatorDraft,
        setSimulatorDraft,
        openPresetInSimulator,
        openSavedBuildInSimulator,
        pendingIncomingSync,
        confirmIncomingSync,
        dismissIncomingSync,
        exportSyncState,
        applyImportedSync,
        isSearchOpen,
        setSearchOpen,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  )
}

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider')
  return ctx
}
