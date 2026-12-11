import { renderFolderExplorer } from './explorer.js';
import { iconEl } from './icons.js';
import { getLang, onLangChange, pick, setLang, t } from './i18n.js';
import { startNetworkGuard } from './network-guard.js';
import { getPluginById, listPlugins } from './registry.js';
import { buildDeepLink, navigateToPlugin, parseHashRoute, startRouter } from './router.js';
import { applyThemeToDom, getTheme, toggleTheme } from './theme.js';
import { el, iconBtn, renderProFooter, showToast } from './ui.js';
import { getOrPickSession, listWorkspaceTree, updateWorkspaceSession } from './workspace-db.js';

export function createStudioShell(rootEl) {
  applyThemeToDom();
  startNetworkGuard();

  let explorerCollapsed = typeof window !== 'undefined' && window.innerWidth < 1024;
  let activeSessionId = '';
  let activeMode = 'workspace';
  let activeCleanup = null;
  let renderSeq = 0;

  async function renderAll() {
    const seq = ++renderSeq;
    const plugins = listPlugins();
    const route = parseHashRoute(plugins[0]?.id || '');
    const activePlugin = getPluginById(route.pluginId);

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

    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }

    const lang = getLang();
    rootEl.innerHTML = '';

    const iconRail = el('nav', { className: 'tm-icon-rail', 'aria-label': 'Plugins' }, [
      el('div', { className: 'tm-logo', text: 'MT' }),
      ...plugins.map((p) =>
        el(
          'button',
          {
            type: 'button',
            className: `tm-rail-btn ${p.id === activePlugin?.id ? 'active' : ''}`,
            onClick: () => {
              activeSessionId = '';
              activeMode = 'workspace';
              navigateToPlugin(p.id);
            },
          },
          [iconEl(p.icon || 'docs', 18), el('span', { text: pick(p.shortLabel || p.title) })]
        )
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'tm-rail-btn tm-mobile-only',
          onClick: () => { explorerCollapsed = !explorerCollapsed; renderAll(); },
        },
        [iconEl('folder', 18), el('span', { text: t('mobileFolders') })]
      ),
    ]);

    const explorer = renderFolderExplorer({
      tree,
      activePlugin,
      activeSession: session,
      collapsed: explorerCollapsed,
      onSelectSession: (ses) => {
        activeSessionId = ses.id;
        if (typeof window !== 'undefined' && window.innerWidth < 1024) explorerCollapsed = true;
        navigateToPlugin(ses.pluginId, { session: ses.id, ...(ses.preset ? { preset: ses.preset } : {}) });
      },
      onRefresh: () => renderAll(),
    });

    const backdrop = el('div', {
      className: `tm-backdrop ${!explorerCollapsed ? 'open' : ''}`,
      onClick: () => { explorerCollapsed = true; renderAll(); },
    });

    const themeBtn = el('button', {
      type: 'button',
      className: 'btn sm ghost',
      title: 'Light / Dark',
      onClick: () => {
        toggleTheme();
        themeBtn.innerHTML = '';
        themeBtn.appendChild(iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15));
      },
    }, [iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15)]);

    const titleSlot = el('div', { style: 'min-width:0;display:flex;align-items:center;' });
    function showTitleLabel(text) {
      titleSlot.innerHTML = '';
      titleSlot.appendChild(
        el('strong', {
          style: 'font-size:13.5px;cursor:text;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 6px;border-radius:4px;',
          title: t('renamePrompt'),
          text,
          onClick: () => {
            if (!session) return;
            let done = false;
            const saveTitle = async () => {
              if (done) return;
              done = true;
              if (inp.value.trim() && inp.value.trim() !== session.title) {
                await updateWorkspaceSession(session.id, { title: inp.value.trim() });
                renderAll();
              } else showTitleLabel(session.title);
            };
            const inp = el('input', {
              className: 'input',
              style: 'height:26px;width:210px;font-weight:600;',
              value: session.title,
              onKeydown: (e) => {
                if (e.key === 'Enter') saveTitle();
                else if (e.key === 'Escape') { done = true; showTitleLabel(session.title); }
              },
              onBlur: saveTitle,
            });
            titleSlot.innerHTML = '';
            titleSlot.appendChild(inp);
            setTimeout(() => { inp.focus(); inp.select(); }, 10);
          },
        })
      );
    }
    showTitleLabel(session?.title || pick(activePlugin?.title));

    const modeSwitch = el('div', { className: 'seg-switch' }, [
      el('button', {
        type: 'button',
        className: `seg-btn ${activeMode === 'workspace' ? 'active' : ''}`,
        text: t('tabWorkspace'),
        onClick: () => { activeMode = 'workspace'; renderAll(); },
      }),
      el('button', {
        type: 'button',
        className: `seg-btn ${activeMode === 'script' ? 'active' : ''}`,
        onClick: () => { activeMode = 'script'; renderAll(); },
      }, [iconEl('code', 13), el('span', { text: t('tabScript') })]),
    ]);

    const topbar = el('header', { className: 'tm-topbar' }, [
      el('div', { className: 'btn-row', style: 'min-width:0;' }, [
        iconBtn({
          icon: 'sidebar',
          className: 'btn sm ghost',
          onClick: () => { explorerCollapsed = !explorerCollapsed; renderAll(); },
        }),
        titleSlot,
        el('span', { className: 'badge ok', text: t('localBadge') }),
      ]),
      modeSwitch,
      el('div', { className: 'btn-row' }, [
        iconBtn({
          icon: 'link',
          label: t('shareLink'),
          className: 'btn sm ghost',
          size: 13,
          onClick: async () => {
            const url = buildDeepLink(activePlugin?.id || '', session?.preset ? { preset: session.preset } : {});
            try { await navigator.clipboard.writeText(url); } catch (_) {}
            showToast(t('copiedLink'));
          },
        }),
        themeBtn,
        el('button', {
          type: 'button',
          className: 'btn sm',
          text: lang.toUpperCase(),
          onClick: () => setLang(lang === 'en' ? 'vi' : 'en'),
        }),
      ]),
    ]);

    const stage = el('div', { className: 'tm-stage' });
    rootEl.appendChild(el('div', { className: 'tm-app' }, [iconRail, backdrop, explorer, el('main', { className: 'tm-main' }, [topbar, stage])]));

    if (activePlugin && viewMod) {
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
      stage.appendChild(renderProFooter(pick(activePlugin.title)));
    }
  }

  startRouter(() => renderAll());
  onLangChange(() => renderAll());
  renderAll();
}
