import type { InvitationLang, InvitationLayout, InvitationTheme } from '../types/invitation';

export const LAYOUT_PRESETS: Array<{
  id: InvitationLayout;
  nameEn: string;
  nameAr: string;
}> = [
  { id: 'editorial-classic', nameEn: 'Classic Framed', nameAr: 'كلاسيكي مؤطّر' },
  { id: 'royal-arch', nameEn: 'Royal Arch', nameAr: 'قوس ملكي' },
  { id: 'modern-split', nameEn: 'Modern Monogram', nameAr: 'مودرن بالمائية' },
];

export const THEME_PRESETS: Array<{
  id: InvitationTheme;
  nameEn: string;
  nameAr: string;
  bg: string;
  accent: string;
  ink: string;
}> = [
  {
    id: 'ivory-gold',
    nameEn: 'Ivory & Gold',
    nameAr: 'العاجي والذهبي',
    bg: '#FAF7F2',
    accent: '#C6A769',
    ink: '#2C221E',
  },
  {
    id: 'midnight-noir',
    nameEn: 'Midnight Noir',
    nameAr: 'الأسود الملكي',
    bg: '#141210',
    accent: '#DFC080',
    ink: '#F5EFE6',
  },
  {
    id: 'emerald-botanical',
    nameEn: 'Emerald Pearl',
    nameAr: 'الزمردي اللؤلؤي',
    bg: '#F4F7F4',
    accent: '#8E7038',
    ink: '#1B2E24',
  },
  {
    id: 'blush-rose',
    nameEn: 'Blush Rose',
    nameAr: 'الوردي الهادئ',
    bg: '#FBF5F4',
    accent: '#B8867A',
    ink: '#362426',
  },
  {
    id: 'royal-sapphire',
    nameEn: 'Royal Sapphire',
    nameAr: 'الأزرق الملكي',
    bg: '#0F1826',
    accent: '#DFC286',
    ink: '#F4F1EA',
  },
  {
    id: 'terracotta-linen',
    nameEn: 'Terracotta Linen',
    nameAr: 'الكتان والتيراكوتا',
    bg: '#F6EFE9',
    accent: '#A9644F',
    ink: '#33211B',
  },
];

export const ADMIN_STRINGS: Record<
  InvitationLang,
  {
    studioTag: string;
    loginTitle: string;
    loginSubtitle: string;
    continueGoogle: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    signInEmail: string;
    signingIn: string;
    controlPanel: string;
    invitationsTitle: string;
    newInvitation: string;
    signOut: string;
    loadingList: string;
    emptyList: string;
    createFirst: string;
    importShowcase: string;
    copyLink: string;
    copied: string;
    open: string;
    rsvps: string;
    edit: string;
    delete: string;
    newModalTitle: string;
    editModalTitle: string;
    designThemeLabel: string;
    layoutStyleLabel: string;
    previewTitle: string;
    groomEn: string;
    brideEn: string;
    groomAr: string;
    brideAr: string;
    slugLabel: string;
    monogramLabel: string;
    sealColorLabel: string;
    defaultLangLabel: string;
    eventDateLabel: string;
    timeEnLabel: string;
    timeArLabel: string;
    coordsLabel: string;
    venueEnLabel: string;
    venueArLabel: string;
    addrEnLabel: string;
    addrArLabel: string;
    blessingArLabel: string;
    heroSubEnLabel: string;
    closingArLabel: string;
    closingEnLabel: string;
    postArLabel: string;
    postEnLabel: string;
    portraitLabel: string;
    uploadPhoto: string;
    clear: string;
    musicLabel: string;
    enableRsvp: string;
    enableGallery: string;
    rsvpCustomTitle: string;
    rsvpModeLabel: string;
    rsvpModeFull: string;
    rsvpModeWish: string;
    showGuestsCount: string;
    showNoteBox: string;
    maxGuests: string;
    rsvpTitleAr: string;
    rsvpTitleEn: string;
    rsvpSubAr: string;
    rsvpSubEn: string;
    rsvpYesAr: string;
    rsvpNoAr: string;
    rsvpSubmitAr: string;
    rsvpSuccessAr: string;
    galleryLabel: string;
    addGalleryPhoto: string;
    cancel: string;
    saveInvitation: string;
    saving: string;
    rsvpsTitle: string;
    confirmed: string;
    guestsTotal: string;
    declined: string;
    loadingRsvps: string;
    noRsvps: string;
    attendingBadge: string;
    declinedBadge: string;
    deleteTitle: string;
    deleteDesc: string;
    confirmDelete: string;
  }
> = {
  ar: {
    studioTag: 'استوديو دعوة',
    loginTitle: 'لوحة تحكم المطور',
    loginSubtitle: 'مخصصة لحساب المطور فقط',
    continueGoogle: 'الدخول بحساب Google',
    emailPlaceholder: 'البريد الإلكتروني',
    passwordPlaceholder: 'كلمة المرور',
    signInEmail: 'تسجيل الدخول بالإيميل',
    signingIn: 'جارٍ الدخول...',
    controlPanel: 'لوحة التحكم',
    invitationsTitle: 'الدعوات',
    newInvitation: 'دعوة جديدة',
    signOut: 'تسجيل خروج',
    loadingList: 'جارٍ تحميل الدعوات...',
    emptyList: 'لا توجد دعوات مضافة في قاعدة البيانات بعد.',
    createFirst: 'إنشاء أول دعوة',
    importShowcase: 'استيراد دعوة أحمد ومنة',
    copyLink: 'نسخ الرابط',
    copied: 'تم النسخ',
    open: 'معاينة',
    rsvps: 'الردود',
    edit: 'تعديل',
    delete: 'حذف',
    newModalTitle: 'إنشاء دعوة زفاف جديدة',
    editModalTitle: 'تعديل الدعوة',
    designThemeLabel: 'تصميم وشكل الدعوة (Theme)',
    layoutStyleLabel: 'تخطيط الإطار (Layout)',
    previewTitle: 'معاينة حية للديزاين قبل الحفظ',
    groomEn: 'اسم العريس (EN)',
    brideEn: 'اسم العروسة (EN)',
    groomAr: 'اسم العريس (عربي)',
    brideAr: 'اسم العروسة (عربي)',
    slugLabel: 'رابط الدعوة (/i/slug)',
    monogramLabel: 'حروف الختم الشمعي',
    sealColorLabel: 'لون الختم الشمعي',
    defaultLangLabel: 'اللغة الافتراضية',
    eventDateLabel: 'تاريخ ووقت الحفل (ISO)',
    timeEnLabel: 'الوقت (EN)',
    timeArLabel: 'الوقت (عربي)',
    coordsLabel: 'إحداثيات الخريطة أو اسم المكان',
    venueEnLabel: 'اسم القاعة / المكان (EN)',
    venueArLabel: 'اسم القاعة / المكان (عربي)',
    addrEnLabel: 'العنوان المكتوب (EN)',
    addrArLabel: 'العنوان المكتوب (عربي)',
    blessingArLabel: 'جملة الدعوة العربية (سطر جديد للانقسام)',
    heroSubEnLabel: 'جملة الدعوة الإنجليزية',
    closingArLabel: 'جملة الختام (عربي)',
    closingEnLabel: 'جملة الختام (EN)',
    postArLabel: 'رسالة ما بعد الفرح (عربي)',
    postEnLabel: 'رسالة ما بعد الفرح (EN)',
    portraitLabel: 'صورة العروسين (اختياري — رابط أو رفع من جهازك)',
    uploadPhoto: 'رفع صورة',
    clear: 'مسح',
    musicLabel: 'رابط أغنية MP3 مخصصة (اختياري)',
    enableRsvp: 'تفعيل نموذج الحضور / التهاني',
    enableGallery: 'تفعيل معرض الصور',
    rsvpCustomTitle: 'تخصيص نموذج الحضور أو الكلمة الحلوة',
    rsvpModeLabel: 'الوضع:',
    rsvpModeFull: 'تأكيد حضور كامل (حضور + عدد + رسالة)',
    rsvpModeWish: 'سيب كلمة حلوة بس (الاسم + التهنئة)',
    showGuestsCount: 'إظهار عدد الحضور',
    showNoteBox: 'إظهار خانة التهنئة',
    maxGuests: 'أقصى عدد:',
    rsvpTitleAr: 'عنوان القسم (عربي)',
    rsvpTitleEn: 'عنوان القسم (EN)',
    rsvpSubAr: 'الوصف الفرعي (عربي)',
    rsvpSubEn: 'الوصف الفرعي (EN)',
    rsvpYesAr: 'نص زر القبول (عربي)',
    rsvpNoAr: 'نص زر الاعتذار (عربي)',
    rsvpSubmitAr: 'نص زر الإرسال (عربي)',
    rsvpSuccessAr: 'رسالة النجاح بعد الإرسال (عربي)',
    galleryLabel: 'صور المعرض (رابط في كل سطر أو رفع من جهازك)',
    addGalleryPhoto: '+ إضافة صورة للمعرض',
    cancel: 'إلغاء',
    saveInvitation: 'حفظ ونشر الدعوة',
    saving: 'جارٍ الحفظ...',
    rsvpsTitle: 'الردود والتهاني',
    confirmed: 'مؤكد',
    guestsTotal: 'إجمالي الأفراد',
    declined: 'معتذر',
    loadingRsvps: 'جارٍ تحميل الردود...',
    noRsvps: 'لا توجد ردود مسجلة بعد.',
    attendingBadge: 'سيحضر',
    declinedBadge: 'اعتذر',
    deleteTitle: 'تأكيد حذف الدعوة',
    deleteDesc: 'لن يتمكن أي ضيف من فتح هذا الرابط بعد الحذف.',
    confirmDelete: 'حذف نهائي',
  },
  en: {
    studioTag: 'da3oa Studio',
    loginTitle: 'da3oa Admin',
    loginSubtitle: 'Restricted to developer account',
    continueGoogle: 'Continue with Google',
    emailPlaceholder: 'Admin Email',
    passwordPlaceholder: 'Password',
    signInEmail: 'Sign In with Email',
    signingIn: 'Signing In...',
    controlPanel: 'da3oa Studio',
    invitationsTitle: 'Wedding Invitations',
    newInvitation: 'New Invitation',
    signOut: 'Sign Out',
    loadingList: 'Loading invitations...',
    emptyList: 'No custom invitations in Firestore yet.',
    createFirst: 'Create First Invitation',
    importShowcase: 'Import Ahmed & Menna',
    copyLink: 'Copy Link',
    copied: 'Copied',
    open: 'Open',
    rsvps: 'RSVPs',
    edit: 'Edit',
    delete: 'Delete',
    newModalTitle: 'New Wedding Invitation',
    editModalTitle: 'Edit Invitation',
    designThemeLabel: 'Design Theme Style',
    layoutStyleLabel: 'Architectural Layout',
    previewTitle: 'Live Design Preview',
    groomEn: 'Groom (EN)',
    brideEn: 'Bride (EN)',
    groomAr: 'Groom (AR)',
    brideAr: 'Bride (AR)',
    slugLabel: 'URL Slug (/i/slug)',
    monogramLabel: 'Wax Seal Monogram',
    sealColorLabel: 'Wax Seal Color',
    defaultLangLabel: 'Default Language',
    eventDateLabel: 'Event Date & Time (ISO)',
    timeEnLabel: 'Time Display (EN)',
    timeArLabel: 'Time Display (AR)',
    coordsLabel: 'Google Maps Coords / Query',
    venueEnLabel: 'Venue Name (EN)',
    venueArLabel: 'Venue Name (AR)',
    addrEnLabel: 'Written Address (EN)',
    addrArLabel: 'Written Address (AR)',
    blessingArLabel: 'Arabic Hero Blessing (new line splits)',
    heroSubEnLabel: 'English Hero Subtitle',
    closingArLabel: 'Closing Quote (AR)',
    closingEnLabel: 'Closing Quote (EN)',
    postArLabel: 'Post-Wedding Message (AR)',
    postEnLabel: 'Post-Wedding Message (EN)',
    portraitLabel: 'Couple Portrait Photo (Optional — URL or Upload)',
    uploadPhoto: 'Upload Photo',
    clear: 'Clear',
    musicLabel: 'Custom Music MP3 URL (Optional)',
    enableRsvp: 'Enable RSVP / Wishes Form',
    enableGallery: 'Enable Photo Gallery',
    rsvpCustomTitle: 'RSVP / Guestbook Customization',
    rsvpModeLabel: 'Mode:',
    rsvpModeFull: 'Full RSVP (Attendance + Guests)',
    rsvpModeWish: 'Sweet Wishes Only (سيب كلمة حلوة)',
    showGuestsCount: 'Show Guests Count',
    showNoteBox: 'Show Wishes / Note Box',
    maxGuests: 'Max Guests:',
    rsvpTitleAr: 'RSVP Title (AR)',
    rsvpTitleEn: 'RSVP Title (EN)',
    rsvpSubAr: 'RSVP Subtitle (AR)',
    rsvpSubEn: 'RSVP Subtitle (EN)',
    rsvpYesAr: 'Accept Button (AR)',
    rsvpNoAr: 'Decline Button (AR)',
    rsvpSubmitAr: 'Submit Button (AR)',
    rsvpSuccessAr: 'Confirmation Message (AR)',
    galleryLabel: 'Gallery Photos (URLs per line or upload)',
    addGalleryPhoto: '+ Upload Gallery Photo',
    cancel: 'Cancel',
    saveInvitation: 'Save Invitation',
    saving: 'Saving...',
    rsvpsTitle: 'RSVPs',
    confirmed: 'Confirmed',
    guestsTotal: 'guests total',
    declined: 'Declined',
    loadingRsvps: 'Loading responses...',
    noRsvps: 'No RSVP responses yet.',
    attendingBadge: 'Attending',
    declinedBadge: 'Declined',
    deleteTitle: 'Delete Invitation',
    deleteDesc: 'Guests with this link will no longer be able to view the invitation.',
    confirmDelete: 'Confirm Delete',
  },
};
