import { Suspense, lazy, useEffect } from 'react'
import { AppStoreProvider, useAppStore } from './hooks/useAppStore'
import { useWorldstate } from './hooks/useWorldstate'
import { HubView } from './components/hub/HubView'
import { AppShell } from './components/layout/AppShell'
import { IncomingSyncPrompt } from './components/my-tenno/SyncModal'

const GuidesView = lazy(() =>
  import('./components/guides/GuidesView').then((m) => ({ default: m.GuidesView }))
)
const BuildsView = lazy(() =>
  import('./components/builds/BuildsView').then((m) => ({ default: m.BuildsView }))
)
const ToolsView = lazy(() =>
  import('./components/tools/ToolsView').then((m) => ({ default: m.ToolsView }))
)
const MyTennoView = lazy(() =>
  import('./components/my-tenno/MyTennoView').then((m) => ({ default: m.MyTennoView }))
)
const SearchPalette = lazy(() =>
  import('./components/layout/SearchPalette').then((m) => ({ default: m.SearchPalette }))
)

function TabLoadingFallback() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true">
      <div className="h-24 rounded-2xl border border-border bg-card/70" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="h-36 rounded-2xl border border-border bg-card/60" />
        <div className="h-36 rounded-2xl border border-border bg-card/60" />
      </div>
    </div>
  )
}

function AppContent() {
  const { activeTab, guidesSubTab, buildsMode, toolsSubTab, myTennoSubTab, isSearchOpen } =
    useAppStore()
  const { worldstate, loading, refresh } = useWorldstate()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [activeTab, guidesSubTab, buildsMode, toolsSubTab, myTennoSubTab])

  return (
    <AppShell>
      {activeTab === 'hub' && (
        <HubView worldstate={worldstate} wsLoading={loading} onRefreshWs={refresh} />
      )}
      {activeTab !== 'hub' && (
        <Suspense fallback={<TabLoadingFallback />}>
          {activeTab === 'guides' && <GuidesView worldstate={worldstate} />}
          {activeTab === 'builds' && <BuildsView />}
          {activeTab === 'tools' && (
            <ToolsView worldstate={worldstate} wsLoading={loading} onRefreshWs={refresh} />
          )}
          {activeTab === 'my-tenno' && <MyTennoView />}
        </Suspense>
      )}

      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchPalette />
        </Suspense>
      )}
      <IncomingSyncPrompt />
    </AppShell>
  )
}

export default function App() {
  return (
    <AppStoreProvider>
      <AppContent />
    </AppStoreProvider>
  )
}
