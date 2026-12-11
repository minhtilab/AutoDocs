import { getLang, onLangChange, pick, setLang, t } from './i18n.js';
import { getNetworkProof, onNetworkProofChange, startNetworkGuard } from './network-guard.js';
import { getPluginById, listPlugins } from './registry.js';
import { buildDeepLink, navigateToPlugin, parseHashRoute, startRouter } from './router.js';
import { el, renderCtaFooter, showToast } from './ui.js';

export function createStudioShell(rootEl) {
  startNetworkGuard();
  let activeCleanup = null;

  async function renderAll() {
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }

    const plugins = listPlugins();
    const route = parseHashRoute(plugins[0]?.id || '');
    const activePlugin = getPluginById(route.pluginId);
    const proof = getNetworkProof();
    const lang = getLang();

    rootEl.innerHTML = '';

    const privacyTextEl = el('span', {
      text: `${t('zeroBytes')} • ${proof.isOffline ? 'OFFLINE' : t('offlineReady')}`,
    });
    const unsubNet = onNetworkProofChange((nextProof) => {
      privacyTextEl.textContent = `${t('zeroBytes')} • ${nextProof.isOffline ? 'OFFLINE' : t('offlineReady')}`;
    });

    const topbar = el('header', { className: 'topbar' }, [
      el('div', { className: 'brand-cluster' }, [
        el('div', { className: 'brand-mark', text: 'MT' }),
        el('div', {}, [
          el('div', { className: 'brand-title', text: 'MinhTiLab AutoDocs' }),
          el('div', { className: 'brand-sub', text: t('brandSub') }),
        ]),
      ]),
      el('div', { className: 'topbar-controls' }, [
        el('div', { className: 'privacy-pill', title: 'Inspect Browser F12 -> Network Tab: 0 bytes of your files leave RAM' }, [
          el('span', { className: 'privacy-dot' }),
          privacyTextEl,
        ]),
        el('button', {
          className: 'btn',
          text: t('copyDeepLink'),
          onClick: async () => {
            const url = buildDeepLink(activePlugin?.id || '', route.params);
            await navigator.clipboard.writeText(url);
            showToast(t('copiedLink'));
          },
        }),
        el('div', { className: 'btn-row' }, [
          el('button', {
            className: `btn ${lang === 'en' ? 'primary' : ''}`,
            text: 'EN',
            onClick: () => setLang('en'),
          }),
          el('button', {
            className: `btn ${lang === 'vi' ? 'primary' : ''}`,
            text: 'VI',
            onClick: () => setLang('vi'),
          }),
        ]),
      ]),
    ]);

    const sidebar = el('aside', { className: 'plugin-sidebar' }, [
      el('div', { className: 'sidebar-heading', text: `${t('sidebarTitle')} (${plugins.length})` }),
      ...plugins.map((p) =>
        el(
          'button',
          {
            className: `plugin-nav-btn ${p.id === activePlugin?.id ? 'active' : ''}`,
            onClick: () => navigateToPlugin(p.id),
          },
          [
            el('span', { className: 'badge', text: pick(p.badge) }),
            el('strong', { style: 'font-size:13.5px;margin-top:2px;', text: pick(p.title) }),
            el('span', { style: 'font-size:11.5px;color:var(--text-muted);', text: pick(p.subtitle) }),
          ]
        )
      ),
      el('div', {
        style: 'margin-top:auto;padding:12px 10px 4px;font-size:11px;color:var(--text-muted);',
        text: t('pluginArchitectureNote'),
      }),
    ]);

    const stage = el('main', { className: 'plugin-stage' });
    const shell = el('div', { className: 'studio-shell' }, [
      topbar,
      el('div', { className: 'workspace-grid' }, [sidebar, stage]),
    ]);
    rootEl.appendChild(shell);

    if (activePlugin) {
      const mountBox = el('div');
      stage.appendChild(mountBox);
      const viewMod = await activePlugin.loadView();
      const pluginCleanup = await viewMod.mount(mountBox, {
        lang,
        params: route.params,
        setPresetParam: (preset) => navigateToPlugin(activePlugin.id, { preset }),
      });
      stage.appendChild(renderCtaFooter(pick(activePlugin.title)));
      activeCleanup = () => {
        unsubNet();
        if (typeof pluginCleanup === 'function') pluginCleanup();
      };
    }
  }

  startRouter(() => renderAll());
  onLangChange(() => renderAll());
  renderAll();
}
