import { useEffect } from 'react'
import { AppStoreProvider, useAppStore } from './hooks/useAppStore'
import { useWorldstate } from './hooks/useWorldstate'
import { BuildsView } from './components/builds/BuildsView'
import { GuidesView } from './components/guides/GuidesView'
import { HubView } from './components/hub/HubView'
import { AppShell } from './components/layout/AppShell'
import { SearchPalette } from './components/layout/SearchPalette'
import { MyTennoView } from './components/my-tenno/MyTennoView'
import { IncomingSyncPrompt } from './components/my-tenno/SyncModal'
import { ToolsView } from './components/tools/ToolsView'

function AppContent() {
  const { activeTab, guidesSubTab, buildsMode, toolsSubTab } = useAppStore()
  const { worldstate, loading, refresh } = useWorldstate()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [activeTab, guidesSubTab, buildsMode, toolsSubTab])

  return (
    <AppShell>
      {activeTab === 'hub' && (
        <HubView worldstate={worldstate} wsLoading={loading} onRefreshWs={refresh} />
      )}
      {activeTab === 'guides' && <GuidesView worldstate={worldstate} />}
      {activeTab === 'builds' && <BuildsView />}
      {activeTab === 'tools' && (
        <ToolsView worldstate={worldstate} wsLoading={loading} onRefreshWs={refresh} />
      )}
      {activeTab === 'my-tenno' && <MyTennoView />}

      <SearchPalette />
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
