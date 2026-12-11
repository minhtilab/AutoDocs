import { iconEl } from './icons.js';
import { getLang, pick, setLang, t } from './i18n.js';
import { buildDeepLink } from './router.js';
import { getTheme, toggleTheme } from './theme.js';
import { el, iconBtn, showToast } from './ui.js';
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
      title: 'Light / Dark',
      onClick: () => {
        toggleTheme();
        themeBtn.innerHTML = '';
        themeBtn.appendChild(iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15));
      },
    },
    [iconEl(getTheme() === 'light' ? 'moon' : 'sun', 15)]
  );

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
              onSessionRenamed();
            } else showTitleLabel(session.title);
          };
          const inp = el('input', {
            className: 'input',
            style: 'height:26px;width:210px;font-weight:600;',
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
          titleSlot.innerHTML = '';
          titleSlot.appendChild(inp);
          setTimeout(() => {
            inp.focus();
            inp.select();
          }, 10);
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
      onClick: () => onModeChange('workspace'),
    }),
    el(
      'button',
      {
        type: 'button',
        className: `seg-btn ${activeMode === 'script' ? 'active' : ''}`,
        onClick: () => onModeChange('script'),
      },
      [iconEl('code', 13), el('span', { text: t('tabScript') })]
    ),
  ]);

  return el('header', { className: 'tm-topbar' }, [
    el('div', { className: 'btn-row', style: 'min-width:0;' }, [
      iconBtn({ icon: 'sidebar', className: 'btn sm ghost', onClick: onToggleExplorer }),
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
          try {
            await navigator.clipboard.writeText(url);
          } catch (_) {}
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
}
