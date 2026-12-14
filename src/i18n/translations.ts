import type { InvitationLang } from '../types/invitation';

export interface UiStrings {
  envelopeTop: string;
  envelopeSubtitle: string;
  tapToOpen: string;
  skip: string;
  replayEnvelope: string;
  saveTheDate: string;
  detailsCue: string;
  theCelebration: string;
  weddingDetails: string;
  dateLabel: string;
  timeLabel: string;
  venueLabel: string;
  ceremonyNote: string;
  countingMoments: string;
  untilWeSay: string;
  celebratedTag: string;
  celebratedTitle: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  locationTag: string;
  meetUs: string;
  findVenue: string;
  addToCalendar: string;
  shareWhatsapp: string;
  copiedToast: string;
  galleryTag: string;
  galleryTitle: string;
  rsvpTag: string;
  rsvpTitle: string;
  rsvpSubtitle: string;
  rsvpName: string;
  rsvpNamePlaceholder: string;
  rsvpAttendance: string;
  rsvpAttendYes: string;
  rsvpAttendNo: string;
  rsvpGuests: string;
  rsvpNote: string;
  rsvpNotePlaceholder: string;
  rsvpSubmit: string;
  rsvpSubmitting: string;
  rsvpSuccessYes: string;
  rsvpSuccessNo: string;
  rsvpError: string;
  colophon: string;
}

export const TRANSLATIONS: Record<InvitationLang, UiStrings> = {
  en: {
    envelopeTop: 'A Special Invitation',
    envelopeSubtitle: "You're invited to celebrate our wedding",
    tapToOpen: 'Tap to open',
    skip: 'Skip',
    replayEnvelope: 'Envelope',
    saveTheDate: 'Save The Date',
    detailsCue: 'Details',
    theCelebration: 'The Celebration',
    weddingDetails: 'Wedding Details',
    dateLabel: 'Date',
    timeLabel: 'Time',
    venueLabel: 'Venue',
    ceremonyNote: 'Golden Hour Ceremony',
    countingMoments: 'Counting Every Moment',
    untilWeSay: 'Until We Say I Do',
    celebratedTag: 'With Endless Gratitude',
    celebratedTitle: 'Thank You for Celebrating With Us',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    locationTag: 'Location',
    meetUs: 'Meet us where the celebration begins',
    findVenue: 'Find the Venue',
    addToCalendar: 'Add to Calendar',
    shareWhatsapp: 'Share via WhatsApp',
    copiedToast: 'Link copied',
    galleryTag: 'Our Moments',
    galleryTitle: 'Captured Memories',
    rsvpTag: 'Kindly Reply',
    rsvpTitle: 'Confirm Your Attendance',
    rsvpSubtitle: 'We would be honored to celebrate this day with you',
    rsvpName: 'Full Name',
    rsvpNamePlaceholder: 'Enter your name',
    rsvpAttendance: 'Will you be attending?',
    rsvpAttendYes: 'Joyfully Accepts',
    rsvpAttendNo: 'Regretfully Declines',
    rsvpGuests: 'Number of Guests',
    rsvpNote: 'Wishes for the Couple (Optional)',
    rsvpNotePlaceholder: 'Leave a warm note...',
    rsvpSubmit: 'Send Confirmation',
    rsvpSubmitting: 'Sending...',
    rsvpSuccessYes: 'Thank you! Your attendance is confirmed. We cannot wait to celebrate with you.',
    rsvpSuccessNo: 'Thank you for letting us know. You will be in our hearts on this special day.',
    rsvpError: 'Could not send right now. Please try again.',
    colophon: 'صمم دعوتك/موقعك الخاص',
  },
  ar: {
    envelopeTop: 'دعوة خاصة',
    envelopeSubtitle: 'يسعدنا حضوركم ومشاركتنا فرحة العمر',
    tapToOpen: 'اضغط لفتح الدعوة',
    skip: 'تخطي',
    replayEnvelope: 'الظرف',
    saveTheDate: 'احفظ التاريخ',
    detailsCue: 'التفاصيل',
    theCelebration: 'تفاصيل الاحتفال',
    weddingDetails: 'موعد ومكان الحفل',
    dateLabel: 'التاريخ',
    timeLabel: 'الوقت',
    venueLabel: 'المكان',
    ceremonyNote: 'حفل في الهواء الطلق',
    countingMoments: 'نعدّ كل لحظة',
    untilWeSay: 'حتى يبدأ أجمل يوم في حياتنا',
    celebratedTag: 'بكل الامتنان والحب',
    celebratedTitle: 'شكرًا لكل من شاركنا أجمل لحظاتنا',
    days: 'أيام',
    hours: 'ساعات',
    minutes: 'دقائق',
    seconds: 'ثواني',
    locationTag: 'الموقع',
    meetUs: 'نلتقي حيث تبدأ أجمل الحكايات',
    findVenue: 'فتح الموقع على الخريطة',
    addToCalendar: 'إضافة للتقويم',
    shareWhatsapp: 'مشاركة عبر واتساب',
    copiedToast: 'تم نسخ الرابط',
    galleryTag: 'ذكرياتنا',
    galleryTitle: 'لحظات لا تُنسى',
    rsvpTag: 'تأكيد الحضور',
    rsvpTitle: 'يسعدنا تأكيد حضوركم',
    rsvpSubtitle: 'تشريفكم يزيد فرحتنا بهجةً واكتمالًا',
    rsvpName: 'الاسم الكامل',
    rsvpNamePlaceholder: 'اكتب اسمك هنا',
    rsvpAttendance: 'هل ستشرفنا بالحضور؟',
    rsvpAttendYes: 'سأحضر بكل سرور',
    rsvpAttendNo: 'أعتذر عن الحضور',
    rsvpGuests: 'عدد الحضور',
    rsvpNote: 'كلمة تهنئة للعروسين (اختياري)',
    rsvpNotePlaceholder: 'اترك دعوة أو رسالة جميلة...',
    rsvpSubmit: 'تأكيد الرد',
    rsvpSubmitting: 'جارٍ الإرسال...',
    rsvpSuccessYes: 'تم تأكيد حضورك بنجاح! يسعدنا لقاؤكم ومشاركتكم فرحتنا.',
    rsvpSuccessNo: 'شكرًا لإبلاغنا، وستظلون دائمًا في قلوبنا في هذا اليوم السعيد.',
    rsvpError: 'حدث خطأ أثناء الإرسال، يرجى المحاولة مرة أخرى.',
    colophon: 'صمم دعوتك/موقعك الخاص',
  },
};
