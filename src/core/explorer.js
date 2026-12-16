import { iconEl } from './icons.js';
import { t } from './i18n.js';
import { downloadText, el, iconBtn, showToast } from './ui.js';
import {
  createWorkspaceFolder,
  createWorkspaceSession,
  deleteWorkspaceSession,
  exportWorkspaceJson,
  importWorkspaceJson,
  restoreWorkspaceSession,
  toggleFolderCollapsed,
} from './workspace-db.js';

export function renderFolderExplorer({
  tree,
  activePlugin,
  activeSession,
  collapsed,
  onSelectSession,
  onRefresh,
}) {
  const aside = el('aside', {
    className: `tm-explorer ${collapsed ? 'collapsed' : ''}`,
    'aria-label': t('mobileFolders'),
  });
  const inlineFolderSlot = el('div');
  const listWrap = el('div', { className: 'tm-explorer-list' });
  let filterText = '';

  function openInlineFolderCreator() {
    inlineFolderSlot.replaceChildren();
    let submitted = false;
    const commit = async () => {
      if (submitted) return;
      submitted = true;
      if (inp.value.trim()) {
        await createWorkspaceFolder(inp.value.trim());
        onRefresh();
      } else {
        inlineFolderSlot.replaceChildren();
      }
    };
    const inp = el('input', {
      className: 'input',
      placeholder: t('folderPrompt'),
      'aria-label': t('folderPrompt'),
      onKeydown: (e) => {
        if (e.key === 'Enter') commit();
        else if (e.key === 'Escape') {
          submitted = true;
          inlineFolderSlot.replaceChildren();
        }
      },
      onBlur: commit,
    });
    inlineFolderSlot.appendChild(inp);
    setTimeout(() => inp.focus(), 10);
  }

  function paintTree() {
    listWrap.replaceChildren();
    const q = filterText.trim().toLowerCase();
    for (const folder of tree.folders) {
      const folderSessions = tree.sessions.filter((s) => {
        if (s.folderId !== folder.id) return false;
        if (!q) return true;
        return s.title.toLowerCase().includes(q) || folder.name.toLowerCase().includes(q);
      });
      if (q && folderSessions.length === 0 && !folder.name.toLowerCase().includes(q)) continue;

      const isFolded = !q && folder.collapsed;
      const headerBtn = el(
        'button',
        {
          type: 'button',
          className: 'folder-header',
          'aria-expanded': String(!isFolded),
          onClick: async () => {
            await toggleFolderCollapsed(folder.id);
            onRefresh();
          },
        },
        [
          iconEl(isFolded ? 'chevronRight' : 'chevronDown', 12),
          iconEl('folder', 13),
          el('span', { text: folder.name }),
          el('span', { className: 'folder-count', text: String(folderSessions.length) }),
        ]
      );

      const itemsBox = el('div');
      if (!isFolded) {
        for (const ses of folderSessions) {
          const isActive = activeSession && ses.id === activeSession.id;
          itemsBox.appendChild(
            el('div', { className: `session-item ${isActive ? 'active' : ''}` }, [
              el('button', {
                type: 'button',
                className: 'session-select-btn',
                title: ses.title,
                text: ses.title,
                onClick: () => onSelectSession(ses),
              }),
              el(
                'button',
                {
                  type: 'button',
                  className: 'session-del',
                  title: t('deleteItem'),
                  'aria-label': `${t('deleteItem')}: ${ses.title}`,
                  onClick: async (ev) => {
                    ev.stopPropagation();
                    if (tree.sessions.length <= 1) return;
                    const backupCopy = structuredClone(ses);
                    await deleteWorkspaceSession(ses.id);
                    onRefresh();
                    showToast(t('deletedToast'), {
                      label: t('undoBtn'),
                      onClick: async () => {
                        await restoreWorkspaceSession(backupCopy);
                        onRefresh();
                      },
                    });
                  },
                },
                [iconEl('trash', 12)]
              ),
            ])
          );
        }
      }
      listWrap.appendChild(el('div', { className: 'folder-group' }, [headerBtn, itemsBox]));
    }
  }

  const searchInput = el('input', {
    className: 'input',
    placeholder: t('searchPlaceholder'),
    'aria-label': t('searchPlaceholder'),
    onInput: (e) => {
      filterText = e.target.value;
      paintTree();
    },
  });

  const topActions = el('div', { className: 'tm-explorer-top' }, [
    el('div', { className: 'btn-row' }, [
      iconBtn({
        icon: 'plus',
        label: t('newSession'),
        className: 'btn primary sm',
        size: 13,
        onClick: async () => {
          const ses = await createWorkspaceSession({
            pluginId: activePlugin.id,
            folderId: activeSession?.folderId,
            title: `${activePlugin.shortLabel?.en || 'Doc'} ${new Date().toTimeString().slice(0, 5)}`,
            preset: activePlugin.presets?.[0] || '',
          });
          onSelectSession(ses);
        },
      }),
      iconBtn({
        icon: 'folderPlus',
        label: t('newFolder'),
        className: 'btn sm',
        size: 13,
        onClick: openInlineFolderCreator,
      }),
    ]),
    inlineFolderSlot,
    searchInput,
  ]);

  const restoreInput = el('input', {
    type: 'file',
    accept: '.json',
    className: 'sr-only',
    'aria-label': t('restoreJson'),
    onChange: async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      try {
        await importWorkspaceJson(await f.text());
        showToast('Workspace restored!');
        onRefresh();
      } catch (err) {
        showToast(err?.message || 'Invalid JSON.');
      }
    },
  });

  const footer = el('div', { className: 'tm-explorer-foot' }, [
    iconBtn({
      icon: 'download',
      label: t('backupJson'),
      className: 'btn sm ghost',
      size: 12,
      onClick: async () => downloadText(await exportWorkspaceJson(), 'AutoDocs_Workspaces.json', 'application/json'),
    }),
    iconBtn({
      icon: 'upload',
      label: t('restoreJson'),
      className: 'btn sm ghost',
      size: 12,
      onClick: () => restoreInput.click(),
    }),
    restoreInput,
  ]);

  paintTree();
  aside.append(topActions, listWrap, footer);
  return aside;
}
