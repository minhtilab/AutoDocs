export const GMAIL_PRESETS = {
  'ap-invoices': {
    id: 'ap-invoices',
    label: { en: 'AP Supplier Invoices -> Drive + Sheets + Due Date', vi: 'Hóa Đơn Nhà Cung Cấp -> Lưu Drive + Ghi Sheets + Nhắc Hạn' },
    gmailQuery: 'label:To-Process has:attachment (invoice OR receipt OR statement)',
    processedLabel: 'Processed-To-Sheets',
    driveFolderId: '1AP_Invoices_Archive_DRIVE_FOLDER_ID',
    pinCalendar: true,
    sampleEmails: [
      {
        msgId: '193b8a10f4c01',
        from: 'billing@shenzhen-powercore-demo.com',
        subject: 'Invoice #INV-2026-8841 - 50x Dual-Voltage PSU Carton',
        date: '2026-12-11',
        attachment: 'INV-2026-8841_PowerCore.pdf',
        body: 'Dear Procurement, Attached is Invoice #INV-2026-8841. Total Amount: USD 2,100.00. Payment Due: 2026-12-25. Wire details enclosed.',
      },
      {
        msgId: '193b8a10f4c02',
        from: 'accounts@aluframe-uk-demo.co.uk',
        subject: 'Statement & Tax Invoice #UK-4092 - Manchester Delivery',
        date: '2026-12-11',
        attachment: 'AluFrame_UK-4092.pdf',
        body: 'Hi Operations, Total Amount: GBP 1,360.00 for 20x Aluminum Frames. Due Date: 2026-12-29.',
      },
    ],
  },
  'tour-bookings': {
    id: 'tour-bookings',
    label: { en: 'OTA / Agent Tour Bookings -> Master Sheet + Calendar', vi: 'Email Đặt Tour / OTA -> Master Sheet + Lịch Khởi Hành' },
    gmailQuery: 'label:Tour-Inbox ("Booking Confirmed" OR "New Reservation" OR "Rooming List")',
    processedLabel: 'Logged-To-MasterSheet',
    driveFolderId: '1Tour_Bookings_Vouchers_DRIVE_FOLDER_ID',
    pinCalendar: true,
    sampleEmails: [
      {
        msgId: '193c9920a1b11',
        from: 'partner-bookings@viator-ota-demo.com',
        subject: 'Booking Confirmed #BR-775102 - Ha Long & Ninh Binh 3D2N (06 Pax)',
        date: '2026-12-11',
        attachment: 'Manifest_BR-775102.pdf',
        body: 'New Reservation #BR-775102. Lead Traveler: Sophie Laurent (6 Pax). Total Amount: USD 1,980.00. Departure Date: 2027-01-19.',
      },
      {
        msgId: '193c9920a1b12',
        from: 'outbound@sydneytravelgroup-demo.com.au',
        subject: 'New Reservation #AU-5521 - Da Nang & Hoi An Private Family Tour',
        date: '2026-12-11',
        attachment: 'Rooming_List_AU-5521.xlsx',
        body: 'Hi Inbound Team, Please confirm land package #AU-5521. Total Amount: USD 3,450.00. Arrival / Due Date: 2027-01-24.',
      },
    ],
  },
};
