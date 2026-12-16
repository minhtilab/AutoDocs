import { t } from '../../core/i18n.js';
import { el, renderBlueprintBox } from '../../core/ui.js';
import { BATCH_DOCS_OAUTH_SCOPES, buildBatchDocsAppsScript } from './blueprint.js';

export function renderBatchDocsTier2(bpCfg) {
  const wrap = el('div');
  const bpMount = el('div');

  function updateCode() {
    bpMount.replaceChildren(
      renderBlueprintBox({
        filename: 'AutoDocs_Sheets_Docs_Gmail_Calendar.gs',
        code: buildBatchDocsAppsScript(bpCfg),
        scopes: BATCH_DOCS_OAUTH_SCOPES,
        instructions: [
          {
            en: 'Open your Google Sheet -> Extensions -> Apps Script, paste this code, and click Save.',
            vi: 'Mở Google Sheet của bạn -> Extensions -> Apps Script, dán bộ mã này vào và bấm Save.',
          },
          {
            en: 'Reload the Sheet -> click menu "MinhTiLab AutoDocs" -> creates per-client Drive PDFs, Gmail Drafts with attachments, and Calendar pins.',
            vi: 'Tải lại Sheet -> bấm menu "MinhTiLab AutoDocs" -> tự xuất PDF lưu đúng folder khách trên Drive, tạo Gmail Draft đính kèm PDF và ghim lịch Calendar.',
          },
        ],
      })
    );
  }

  const cfgCard = el('div', { className: 'card' }, [
    el('div', { className: 'grid-3' }, [
      el('label', { className: 'field no-mb' }, [
        el('span', { className: 'field-label', text: t('sheetTabLabel') }),
        el('input', {
          className: 'input',
          value: bpCfg.sheetName,
          onInput: (e) => { bpCfg.sheetName = e.target.value; updateCode(); },
        }),
      ]),
      el('label', { className: 'field no-mb' }, [
        el('span', { className: 'field-label', text: t('docTplIdLabel') }),
        el('input', {
          className: 'input',
          value: bpCfg.docTemplateId,
          onInput: (e) => { bpCfg.docTemplateId = e.target.value; updateCode(); },
        }),
      ]),
      el('label', { className: 'field no-mb' }, [
        el('span', { className: 'field-label', text: t('rootFolderIdLabel') }),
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
