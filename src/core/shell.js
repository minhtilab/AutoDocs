import { renderEnterprisePage } from '../landing/enterprise-page.js';
import { renderHomePage } from '../landing/home-page.js';
import { renderToolSeoPage } from '../landing/tool-seo-page.js';
import { renderFolderExplorer } from './explorer.js';
import { iconEl } from './icons.js';
import { getLang, onLangChange, pick, setLang, t } from './i18n.js';
import { startNetworkGuard } from './network-guard.js';
import { getPluginById, listPlugins } from './registry.js';
import { buildToolSeoHref, goEnterprise, goHome, goToolSeo, navigateToPlugin, parseHashRoute, startRouter } from './router.js';
import { applyThemeToDom } from './theme.js';
import { renderStudioTopbar } from './topbar.js';
import { el } from './ui.js';
import { registerWebMcpTools } from './webmcp.js';
import { getOrPickSession, listWorkspaceTree, updateWorkspaceSession } from './workspace-db.js';

export function createStudioShell(rootEl) {
  applyThemeToDom();
  startNetworkGuard();
  registerWebMcpTools();

  let explorerCollapsed = typeof window !== 'undefined' && window.innerWidth < 1024;
  let activeSessionId = '';
  let lastPluginId = '';
  let activeMode = 'workspace';
  let activeCleanup = null;
  let topbarCleanup = null;
  let renderSeq = 0;

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !explorerCollapsed && window.innerWidth < 1024) {
        explorerCollapsed = true;
        renderAll();
      }
    });
  }

  async function renderAll() {
    const seq = ++renderSeq;
    const plugins = listPlugins();
    const route = parseHashRoute(plugins[0]?.id || 'batch-docs');

    if (route.routeLang === 'en' || route.routeLang === 'vi') {
      setLang(route.routeLang, false);
    }

    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }
    if (typeof topbarCleanup === 'function') {
      topbarCleanup();
      topbarCleanup = null;
    }

    if (route.surface === 'home') {
      renderHomePage(rootEl);
      window.scrollTo?.(0, 0);
      return;
    }
    if (route.surface === 'enterprise') {
      renderEnterprisePage(rootEl);
      window.scrollTo?.(0, 0);
      return;
    }
    if (route.surface === 'tool-seo') {
      renderToolSeoPage(rootEl, getPluginById(route.pluginId), route.routeLang);
      window.scrollTo?.(0, 0);
      return;
    }

    const activePlugin = getPluginById(route.pluginId);
    if (activePlugin?.id && activePlugin.id !== lastPluginId) {
      if (!route.params.session) activeSessionId = '';
      lastPluginId = activePlugin.id;
    }

    const [tree, viewMod] = await Promise.all([
      listWorkspaceTree(),
      activePlugin ? activePlugin.loadView() : Promise.resolve(null),
    ]);
    if (seq !== renderSeq) return;

    const session = await getOrPickSession({
      sessionId: route.params.session || activeSessionId,
      pluginId: activePlugin?.id,
      preset: route.params.preset,
    });
    if (seq !== renderSeq) return;
    activeSessionId = session?.id || '';

    rootEl.replaceChildren();

    const iconRail = el('nav', { className: 'tm-icon-rail', 'aria-label': 'Workspace Tools' }, [
      el('button', {
        type: 'button',
        className: 'tm-logo',
        title: t('homeBack'),
        'aria-label': t('homeBack'),
        text: 'MT',
        onClick: () => goHome(),
      }),
      ...plugins.map((p) =>
        el(
          'button',
          {
            type: 'button',
            className: `tm-rail-btn ${p.id === activePlugin?.id ? 'active' : ''}`,
            'aria-current': p.id === activePlugin?.id ? 'page' : undefined,
            onClick: () => {
              activeSessionId = '';
              activeMode = 'workspace';
              navigateToPlugin(p.id);
            },
          },
          [iconEl(p.icon || 'docs', 18), el('span', { text: pick(p.shortLabel || p.title) })]
        )
      ),
    ]);

    const explorer = renderFolderExplorer({
      tree,
      activePlugin,
      activeSession: session,
      collapsed: explorerCollapsed,
      onSelectSession: (ses) => {
        activeSessionId = ses.id;
        lastPluginId = ses.pluginId;
        if (typeof window !== 'undefined' && window.innerWidth < 1024) explorerCollapsed = true;
        navigateToPlugin(ses.pluginId, { session: ses.id, ...(ses.preset ? { preset: ses.preset } : {}) });
      },
      onRefresh: () => renderAll(),
    });

    const backdrop = el('div', {
      className: `tm-backdrop ${!explorerCollapsed ? 'open' : ''}`,
      onClick: () => { explorerCollapsed = true; renderAll(); },
    });

    const topbar = renderStudioTopbar({
      session,
      activePlugin,
      activeMode,
      onToggleExplorer: () => { explorerCollapsed = !explorerCollapsed; renderAll(); },
      onModeChange: (m) => { activeMode = m; renderAll(); },
      onSessionRenamed: () => renderAll(),
    });
    topbarCleanup = topbar._cleanup || null;

    const stage = el('div', { className: 'tm-stage' });
    rootEl.appendChild(el('div', { className: 'tm-app' }, [iconRail, backdrop, explorer, el('main', { className: 'tm-main' }, [topbar, stage])]));

    if (activePlugin && viewMod) {
      const lang = getLang();
      const seoHref = buildToolSeoHref(activePlugin, lang);
      stage.appendChild(
        el('div', { className: 'studio-head' }, [
          el('h1', { className: 'studio-h1', text: pick(activePlugin.title) }),
          el('a', {
            className: 'btn sm ghost',
            href: seoHref,
            text: t('techSpecsLink'),
            onClick: (ev) => {
              if (!ev.metaKey && !ev.ctrlKey) {
                ev.preventDefault();
                goToolSeo(activePlugin, lang);
              }
            },
          }),
        ])
      );
      const mountBox = el('div');
      stage.appendChild(mountBox);
      activeCleanup = await viewMod.mount(mountBox, {
        lang,
        mode: activeMode,
        params: route.params,
        session,
        saveSessionData: async (dataPatch, extraPatch = {}) => {
          if (!session) return;
          const updated = await updateWorkspaceSession(session.id, { data: dataPatch, ...extraPatch });
          if (updated) session.data = updated.data;
        },
        setPresetParam: async (preset) => {
          if (session) await updateWorkspaceSession(session.id, { preset, data: null });
          navigateToPlugin(activePlugin.id, { session: session?.id || '', preset });
        },
      });
      stage.appendChild(
        el('footer', { className: 'pro-footer' }, [
          el('span', { text: t('footerNote') }),
          el('div', { className: 'btn-row' }, [
            el('button', { type: 'button', className: 'btn sm ghost', text: t('homeBack'), onClick: () => goHome() }),
            el('button', { type: 'button', className: 'btn sm', text: t('copyBrief'), onClick: () => goEnterprise() }),
          ]),
        ])
      );
    }
  }

  startRouter(() => renderAll());
  onLangChange(() => renderAll());
  renderAll();
}
