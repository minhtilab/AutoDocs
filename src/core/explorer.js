import { iconEl } from './icons.js';
import { t } from './i18n.js';
import { downloadText, el, iconBtn, showToast } from './ui.js';
import {
  createWorkspaceFolder,
  createWorkspaceSession,
  deleteWorkspaceSession,
  exportWorkspaceJson,
  importWorkspaceJson,
  toggleFolderCollapsed,
} from './workspace-db.js';

export function renderFolderExplorer({
  tree,
  activePlugin,
  activeSession,
  collapsed,
  searchQuery,
  onSearchChange,
  onSelectSession,
  onRefresh,
}) {
  const aside = el('aside', { className: `tm-explorer ${collapsed ? 'collapsed' : ''}` });

  const searchInput = el('input', {
    className: 'input',
    placeholder: t('searchPlaceholder'),
    value: searchQuery,
    onInput: (e) => onSearchChange(e.target.value),
  });

  const topActions = el('div', { className: 'tm-explorer-top' }, [
    el('div', { className: 'btn-row' }, [
      iconBtn({
        icon: 'plus',
        label: t('newSession'),
        className: 'btn primary sm',
        size: 14,
        onClick: async () => {
          const ses = await createWorkspaceSession({
            pluginId: activePlugin.id,
            folderId: activeSession?.folderId,
            title: `${activePlugin.shortLabel?.en || 'Session'} — ${new Date().toTimeString().slice(0, 5)}`,
            preset: activePlugin.presets?.[0] || '',
          });
          onSelectSession(ses);
        },
      }),
      iconBtn({
        icon: 'folderPlus',
        label: t('newFolder'),
        className: 'btn sm',
        size: 14,
        onClick: async () => {
          const name = window.prompt(t('folderPrompt'), 'Client Project');
          if (!name || !name.trim()) return;
          await createWorkspaceFolder(name);
          onRefresh();
        },
      }),
    ]),
    searchInput,
  ]);

  const q = searchQuery.trim().toLowerCase();
  const listWrap = el('div', { className: 'tm-explorer-list' });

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
        onClick: async () => {
          await toggleFolderCollapsed(folder.id);
          onRefresh();
        },
      },
      [
        iconEl(isFolded ? 'chevronRight' : 'chevronDown', 13),
        iconEl('folder', 14),
        el('span', { text: folder.name }),
        el('span', { className: 'folder-count', text: String(folderSessions.length) }),
      ]
    );

    const itemsBox = el('div');
    if (!isFolded) {
      for (const ses of folderSessions) {
        const isActive = activeSession && ses.id === activeSession.id;
        const row = el(
          'div',
          {
            className: `session-item ${isActive ? 'active' : ''}`,
            onClick: () => onSelectSession(ses),
          },
          [
            el('span', { className: 'session-title', title: `${ses.title} (${ses.updatedAt})`, text: ses.title }),
            el(
              'button',
              {
                type: 'button',
                className: 'session-del',
                title: 'Delete session',
                onClick: async (ev) => {
                  ev.stopPropagation();
                  if (tree.sessions.length <= 1) return;
                  await deleteWorkspaceSession(ses.id);
                  onRefresh();
                },
              },
              [iconEl('trash', 13)]
            ),
          ]
        );
        itemsBox.appendChild(row);
      }
    }

    listWrap.appendChild(el('div', { className: 'folder-group' }, [headerBtn, itemsBox]));
  }

  const restoreInput = el('input', {
    type: 'file',
    accept: '.json',
    style: 'display:none;',
    onChange: async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        await importWorkspaceJson(await f.text());
        showToast('Workspace folders & sessions restored!');
        onRefresh();
      } catch (err) {
        showToast('Invalid backup JSON file.');
      }
    },
  });

  const footer = el('div', { className: 'tm-explorer-foot' }, [
    iconBtn({
      icon: 'download',
      label: t('backupJson'),
      className: 'btn sm ghost',
      size: 13,
      onClick: async () => {
        const json = await exportWorkspaceJson();
        downloadText(json, 'MinhTiLab_AutoDocs_Workspaces.json', 'application/json');
      },
    }),
    iconBtn({
      icon: 'upload',
      label: t('restoreJson'),
      className: 'btn sm ghost',
      size: 13,
      onClick: () => restoreInput.click(),
    }),
    restoreInput,
  ]);

  aside.append(topActions, listWrap, footer);
  return aside;
}
