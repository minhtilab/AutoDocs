import { iconEl } from './icons.js';
import { getLang, pick, setLang, t } from './i18n.js';
import { getNetworkProof, onNetworkProofChange } from './network-guard.js';
import { buildDeepLink } from './router.js';
import { getTheme, onThemeChange, toggleTheme } from './theme.js';
import { copyToClipboard, el, iconBtn } from './ui.js';
import { updateWorkspaceSession } from './workspace-db.js';

export function renderStudioTopbar({
  session,
  activePlugin,
  activeMode,
  onToggleExplorer,
  onModeChange,
  onSessionRenamed,
}) {
  const lang = getLang();

  const themeBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn sm ghost',
      title: t('toggleTheme'),
      'aria-label': t('toggleTheme'),
      onClick: () => toggleTheme(),
    },
    [iconEl(getTheme() === 'dark' ? 'sun' : 'moon', 15)]
  );

  const unsubTheme = onThemeChange((th) => {
    themeBtn.replaceChildren(iconEl(th === 'dark' ? 'sun' : 'moon', 15));
  });

  const netBadge = el('span', { className: 'badge ok tm-net-badge', text: t('localBadge') });
  function syncNetBadge(snap) {
    if (snap.externalRequestsCount > 0) {
      netBadge.className = 'badge amber tm-net-badge';
      netBadge.textContent = `Ext: ${snap.externalRequestsCount}`;
    } else {
      netBadge.className = 'badge ok tm-net-badge';
      netBadge.textContent = snap.isOffline ? 'Offline • 0 B' : t('localBadge');
    }
  }
  syncNetBadge(getNetworkProof());
  const unsubNet = onNetworkProofChange(syncNetBadge);

  const titleSlot = el('div', { className: 'tm-title-slot' });
  function showTitleLabel(text) {
    titleSlot.replaceChildren(
      el('button', {
        type: 'button',
        className: 'tm-title-btn',
        title: t('renamePrompt'),
        'aria-label': `${t('renamePrompt')}: ${text}`,
        text,
        onClick: () => {
          if (!session) return;
          let done = false;
          const saveTitle = async () => {
            if (done) return;
            done = true;
            const nextVal = inp.value.trim();
            if (nextVal && nextVal !== session.title) {
              await updateWorkspaceSession(session.id, { title: nextVal });
              onSessionRenamed();
            } else {
              showTitleLabel(session.title);
            }
          };
          const inp = el('input', {
            className: 'input tm-title-input',
            'aria-label': t('renamePrompt'),
            value: session.title,
            onKeydown: (e) => {
              if (e.key === 'Enter') saveTitle();
              else if (e.key === 'Escape') {
                done = true;
                showTitleLabel(session.title);
              }
            },
            onBlur: saveTitle,
          });
          titleSlot.replaceChildren(inp);
          setTimeout(() => {
            inp.focus();
            inp.select();
          }, 10);
        },
      })
    );
  }
  showTitleLabel(session?.title || pick(activePlugin?.title));

  const modeSwitch = el('div', { className: 'seg-switch', role: 'tablist' }, [
    el('button', {
      type: 'button',
      role: 'tab',
      'aria-selected': String(activeMode === 'workspace'),
      className: `seg-btn ${activeMode === 'workspace' ? 'active' : ''}`,
      text: t('tabWorkspace'),
      onClick: () => onModeChange('workspace'),
    }),
    el(
      'button',
      {
        type: 'button',
        role: 'tab',
        'aria-selected': String(activeMode === 'script'),
        className: `seg-btn ${activeMode === 'script' ? 'active' : ''}`,
        onClick: () => onModeChange('script'),
      },
      [iconEl('code', 13), el('span', { text: t('tabScript') })]
    ),
  ]);

  const header = el('header', { className: 'tm-topbar' }, [
    el('div', { className: 'tm-top-left' }, [
      iconBtn({
        icon: 'sidebar',
        ariaLabel: t('toggleSidebar'),
        title: t('toggleSidebar'),
        className: 'btn sm ghost',
        onClick: onToggleExplorer,
      }),
      titleSlot,
      netBadge,
    ]),
    modeSwitch,
    el('div', { className: 'tm-top-right' }, [
      iconBtn({
        icon: 'link',
        label: t('shareLink'),
        className: 'btn sm ghost',
        size: 13,
        onClick: () => {
          const url = buildDeepLink(activePlugin?.id || '', session?.preset ? { preset: session.preset } : {});
          copyToClipboard(url, t('copiedLink'));
        },
      }),
      themeBtn,
      el('button', {
        type: 'button',
        className: 'btn sm',
        'aria-label': t('toggleLang'),
        text: lang.toUpperCase(),
        onClick: () => setLang(lang === 'en' ? 'vi' : 'en'),
      }),
    ]),
  ]);

  header._cleanup = () => {
    unsubTheme();
    unsubNet();
  };
  return header;
}
