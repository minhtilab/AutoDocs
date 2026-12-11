import { el, renderBlueprintBox } from '../../core/ui.js';
import { buildBatchDocsAppsScript } from './blueprint.js';

export function renderBatchDocsTier2(bpCfg) {
  const wrap = el('div');
  const bpMount = el('div');

  function updateCode() {
    bpMount.innerHTML = '';
    bpMount.appendChild(
      renderBlueprintBox({
        filename: 'AutoDocs_Sheets_Docs_Gmail_Calendar.gs',
        code: buildBatchDocsAppsScript(bpCfg),
        instructions: [
          {
            en: 'Open your Google Sheet -> Extensions -> Apps Script, paste this code, and click Save.',
            vi: 'Mở Google Sheet của bạn -> Extensions -> Apps Script, dán bộ mã này vào và bấm Save.',
          },
          {
            en: 'Reload the Sheet -> click menu "⚡ MinhTiLab AutoDocs" -> creates per-client Drive PDFs, Gmail Drafts with attachments, and Calendar pins.',
            vi: 'Tải lại Sheet -> bấm menu "⚡ MinhTiLab AutoDocs" -> tự xuất PDF lưu đúng folder khách trên Drive, tạo Gmail Draft đính kèm PDF và ghim lịch Calendar.',
          },
        ],
      })
    );
  }

  const cfgCard = el('div', { className: 'card' }, [
    el('div', { className: 'grid-3' }, [
      el('div', { className: 'field' }, [
        el('label', { text: 'Google Sheet Tab Name' }),
        el('input', {
          className: 'input',
          value: bpCfg.sheetName,
          onInput: (e) => { bpCfg.sheetName = e.target.value; updateCode(); },
        }),
      ]),
      el('div', { className: 'field' }, [
        el('label', { text: 'Google Docs Template ID' }),
        el('input', {
          className: 'input',
          value: bpCfg.docTemplateId,
          onInput: (e) => { bpCfg.docTemplateId = e.target.value; updateCode(); },
        }),
      ]),
      el('div', { className: 'field' }, [
        el('label', { text: 'Target Google Drive Root Folder ID' }),
        el('input', {
          className: 'input',
          value: bpCfg.rootFolderId,
          onInput: (e) => { bpCfg.rootFolderId = e.target.value; updateCode(); },
        }),
      ]),
    ]),
  ]);

  updateCode();
  wrap.append(cfgCard, bpMount);
  return wrap;
}
