export const GATEKEEPER_PRESETS = {
  'tvt-exam': {
    id: 'tvt-exam',
    label: { en: 'TVT-Style Timed Localization / Tech Exam (60m)', vi: 'Cổng Thi Tuyển Dịch Thuật / Kỹ Thuật (60 Phút)' },
    portalTitle: 'Timed Localization & Technical Assessment Portal',
    durationMinutes: 60,
    targetFileId: '1ExamPacket_SourceVideo_Brief_DRIVE_FILE_ID',
    candidateEmail: 'candidate.linguist@agency-test-demo.com',
    lockCopyDownload: true,
    folderBlueprint: ['01_Source_Media_ReadOnly', '02_Style_Guide_TTSG', '03_Candidate_Submission_Drop'],
  },
  'nda-onboarding': {
    id: 'nda-onboarding',
    label: { en: 'Confidential Bid Room + Client Folder Onboarding', vi: 'Phòng Hồ Sơ Thầu Mật + Cây Thư Mục Khách Mới' },
    portalTitle: 'Confidential Vendor Bid & NDA Data Room (120m)',
    durationMinutes: 120,
    targetFileId: '1Confidential_RFP_Specs_Pricing_DRIVE_FILE_ID',
    candidateEmail: 'estimator@contractor-bid-demo.com',
    lockCopyDownload: true,
    folderBlueprint: ['01_Signed_NDA_&_Contracts', '02_Project_Briefs_&_Assets', '03_Deliverables_&_QC', '04_Invoices_&_Receipts'],
  },
};
