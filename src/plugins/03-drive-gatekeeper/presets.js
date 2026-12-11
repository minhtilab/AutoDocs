export const GATEKEEPER_PRESETS = {
  'tvt-exam': {
    id: 'tvt-exam',
    label: { en: 'TVT Exam (60m)', vi: 'Đề Thi TVT (60p)' },
    portalTitle: 'Timed Localization Assessment (60m)',
    durationMinutes: 60,
    targetFileId: '1ExamPacket_SourceVideo_Brief_DRIVE_ID',
    candidateEmail: 'linguist.5917@candidate-demo.com',
    sampleClient: 'TVT_Candidate_5917',
    lockCopyDownload: true,
    folderBlueprint: ['01_Source_Media_ReadOnly', '02_Style_Guide_TTSG', '03_Candidate_Submission'],
  },
  'nda-onboarding': {
    id: 'nda-onboarding',
    label: { en: 'NDA Bid Room (120m)', vi: 'Phòng Thầu NDA (120p)' },
    portalTitle: 'Confidential RFP & NDA Data Room',
    durationMinutes: 120,
    targetFileId: '1Confidential_RFP_Pricing_DRIVE_ID',
    candidateEmail: 'estimator@pacific-logistics-demo.com.au',
    sampleClient: 'Pacific_Logistics_AU',
    lockCopyDownload: true,
    folderBlueprint: ['01_Signed_NDA_&_Contracts', '02_Project_Briefs', '03_Deliverables_QC', '04_Invoices'],
  },
};
