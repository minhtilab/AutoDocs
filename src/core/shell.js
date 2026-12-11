import { renderFolderExplorer } from './explorer.js';
import { iconEl } from './icons.js';
import { getLang, onLangChange, pick, setLang, t } from './i18n.js';
import { startNetworkGuard } from './network-guard.js';
import { getPluginById, listPlugins } from './registry.js';
import { buildDeepLink, navigateToPlugin, parseHashRoute, startRouter } from './router.js';
import { applyThemeToDom, getTheme, onThemeChange, toggleTheme } from './theme.js';
import { el, iconBtn, renderCtaFooter, showToast } from './ui.js';
import { getOrPickSession, listWorkspaceTree, updateWorkspaceSession } from './workspace-db.js';

export function createStudioShell(rootEl) {
  applyThemeToDom();
  startNetworkGuard();

  let explorerCollapsed = typeof window !== 'undefined' && window.innerWidth < 1024;
  let searchQuery = '';
  let activeSessionId = '';
  let activeCleanup = null;

  async function renderAll() {
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }

    const plugins = listPlugins();
    const route = parseHashRoute(plugins[0]?.id || '');
    const activePlugin = getPluginById(route.pluginId);
    const tree = await listWorkspaceTree();
    const session = await getOrPickSession({
      sessionId: route.params.session || activeSessionId,
      pluginId: activePlugin?.id,
      preset: route.params.preset,
    });
    activeSessionId = session?.id || '';

    const lang = getLang();
    const theme = getTheme();
    rootEl.innerHTML = '';

    // Column 1: TypingMind Slim Dark Icon Dock (turns into iOS Bottom Tab Bar on Mobile)
    const iconRail = el('nav', { className: 'tm-icon-rail', 'aria-label': 'Workspace Plugins' }, [
      el('div', { className: 'tm-logo', text: 'MT' }),
      ...plugins.map((p) =>
        el(
          'button',
          {
            type: 'button',
            className: `tm-rail-btn ${p.id === activePlugin?.id ? 'active' : ''}`,
            onClick: () => {
              activeSessionId = '';
              navigateToPlugin(p.id);
            },
          },
          [iconEl(p.icon || 'docs', 19), el('span', { text: pick(p.shortLabel || p.title) })]
        )
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'tm-rail-btn tm-mobile-only',
          onClick: () => {
            explorerCollapsed = !explorerCollapsed;
            renderAll();
          },
        },
        [iconEl('folder', 19), el('span', { text: t('mobileFolders') })]
      ),
      el('div', { className: 'tm-rail-spacer' }),
      el(
        'button',
        {
          type: 'button',
          className: 'tm-rail-btn tm-desktop-rail-only',
          title: 'Toggle Light / Dark Appearance',
          onClick: () => toggleTheme(),
        },
        [iconEl(theme === 'light' ? 'moon' : 'sun', 18), el('span', { text: theme === 'light' ? 'Dark' : 'Light' })]
      ),
    ]);

    // Column 2: Folders & Saved Sessions Explorer
    const explorer = renderFolderExplorer({
      tree,
      activePlugin,
      activeSession: session,
      collapsed: explorerCollapsed,
      searchQuery,
      onSearchChange: (val) => {
        searchQuery = val;
        renderAll();
      },
      onSelectSession: (ses) => {
        activeSessionId = ses.id;
        if (typeof window !== 'undefined' && window.innerWidth < 1024) explorerCollapsed = true;
        navigateToPlugin(ses.pluginId, { session: ses.id, ...(ses.preset ? { preset: ses.preset } : {}) });
      },
      onRefresh: () => renderAll(),
    });

    const backdrop = el('div', {
      className: `tm-backdrop ${!explorerCollapsed ? 'open' : ''}`,
      onClick: () => {
        explorerCollapsed = true;
        renderAll();
      },
    });

    // Column 3: Spacious Document Workspace
    const savedIndicator = el('span', { className: 'badge ok', text: `${t('autoSaved')} • ${t('zeroBytes')}` });

    const topbar = el('header', { className: 'tm-topbar' }, [
      el('div', { className: 'btn-row', style: 'min-width:0;' }, [
        iconBtn({
          icon: 'sidebar',
          className: 'btn sm ghost',
          title: t('workspaces'),
          onClick: () => {
            explorerCollapsed = !explorerCollapsed;
            renderAll();
          },
        }),
        el('strong', {
          style: 'font-size:14px;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;',
          title: 'Click to rename this saved session',
          text: session?.title || pick(activePlugin?.title),
          onClick: async () => {
            if (!session) return;
            const nextTitle = window.prompt(t('renamePrompt'), session.title);
            if (nextTitle && nextTitle.trim()) {
              await updateWorkspaceSession(session.id, { title: nextTitle.trim() });
              renderAll();
            }
          },
        }),
      ]),
      el('div', { className: 'btn-row' }, [
        savedIndicator,
        iconBtn({
          icon: 'link',
          label: t('copyDeepLink'),
          className: 'btn sm',
          size: 13,
          onClick: async () => {
            const url = buildDeepLink(activePlugin?.id || '', session?.preset ? { preset: session.preset } : {});
            await navigator.clipboard.writeText(url);
            showToast(t('copiedLink'));
          },
        }),
        iconBtn({
          icon: theme === 'light' ? 'moon' : 'sun',
          className: 'btn sm ghost tm-mobile-only',
          size: 15,
          onClick: () => toggleTheme(),
        }),
        el('button', {
          type: 'button',
          className: 'btn sm',
          text: lang === 'en' ? 'EN | VI' : 'VI | EN',
          onClick: () => setLang(lang === 'en' ? 'vi' : 'en'),
        }),
      ]),
    ]);

    const stage = el('div', { className: 'tm-stage' });
    const mainCol = el('main', { className: 'tm-main' }, [topbar, stage]);

    rootEl.appendChild(el('div', { className: 'tm-app' }, [iconRail, backdrop, explorer, mainCol]));

    if (activePlugin) {
      const mountBox = el('div');
      stage.appendChild(mountBox);
      const viewMod = await activePlugin.loadView();
      activeCleanup = await viewMod.mount(mountBox, {
        lang,
        params: route.params,
        session,
        saveSessionData: async (dataPatch, extraPatch = {}) => {
          if (!session) return;
          const updated = await updateWorkspaceSession(session.id, { data: dataPatch, ...extraPatch });
          if (updated) {
            session.data = updated.data;
            savedIndicator.textContent = `${t('autoSaved')} ${updated.updatedAt.slice(11)} • ${t('zeroBytes')}`;
          }
        },
        setPresetParam: async (preset) => {
          if (session) await updateWorkspaceSession(session.id, { preset, data: null });
          navigateToPlugin(activePlugin.id, { session: session?.id || '', preset });
        },
      });
      stage.appendChild(renderCtaFooter(pick(activePlugin.title)));
    }
  }

  startRouter(() => renderAll());
  onLangChange(() => renderAll());
  onThemeChange(() => renderAll());
  renderAll();
}
