// UI strings for the landing page, in English and Khmer.
// Khmer copy follows store/play-store-listing.md in the app repo; have a native
// speaker review new strings before release.

export const languages = { en: 'English', km: 'ខ្មែរ' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';

const en = {
  'meta.title': 'Nomi: Meet real people near you',
  'meta.description':
    'Meet real people near you. Say what you are looking for, from new friends to a hiking buddy, then chat with photos and voice notes.',

  'nav.features': 'Features',
  'nav.safety': 'Safety',
  'nav.faq': 'FAQ',
  'nav.download': 'Get the app',

  'hero.eyebrow': 'Now in Phnom Penh',
  'hero.title': 'Meet real people near you',
  'hero.title.lead': 'Meet real people',
  'hero.title.accent': 'near you',
  'hero.bubble.in': 'Hi! Coffee near RUPP? ☕',
  'hero.bubble.out': 'Sure, Saturday works 😊',
  'hero.safetyLink': 'How Nomi keeps you safe',
  'hero.duo.alt': "Nomi on a half-folded iPhone Duo: the Nearby list beside Aliza's profile",
  'hero.chat.alt': 'A Nomi chat with Jonas Berg: route tips and a beach photo',
  'hero.subtitle':
    'Say what you are looking for, from new friends to a language partner or a hiking buddy, then turn a quick hello into real plans.',

  'store.appStore.alt': 'Download on the App Store',
  'store.play.alt': 'Get it on Google Play',

  'how.title': 'How Nomi works',
  'how.1.title': 'Say what you are looking for',
  'how.1.body': 'Friends, a language partner, a travel buddy and more. Pick your interests too.',
  'how.2.title': 'See who is nearby',
  'how.2.body': 'Browse people around you with their approximate distance and shared interests.',
  'how.3.title': 'Say hello',
  'how.3.body': 'Chat with photos and voice notes, then call before you meet.',

  'features.title': 'Everything you need to start a conversation',
  'features.discover.title': 'Discover people nearby',
  'features.discover.body':
    'See people around you with their approximate distance. Filter by distance and gender, and get recommendations based on shared interests.',
  'features.lookingFor.title': 'Say what you want',
  'features.lookingFor.body':
    'Friends, a language partner, a travel or hiking buddy: choose what you are here for so the right people find you first.',
  'features.chat.title': 'Chat the way you like',
  'features.chat.body':
    'Fast real-time messaging with photos, voice notes, replies, read receipts and group chats for your next trip.',
  'features.profile.title': 'A profile that feels like you',
  'features.profile.body':
    'Great photos, your interests and a short bio. Share your Nomi QR code or user code to add friends instantly.',

  'features.privacy.title': 'Privacy you control',
  'features.privacy.body':
    'Choose who can find you, who can message you and whether people see you online.',
  'gallery.tab.discover': 'Nearby',
  'gallery.tab.lookingFor': 'Looking for',
  'gallery.tab.chat': 'Chat',
  'gallery.tab.profile': 'Profile',
  'gallery.tab.privacy': 'Privacy',
  'gallery.device.label': 'Show on',
  'gallery.device.phone': 'Phone',
  'gallery.device.tablet': 'Tablet',
  'gallery.device.foldable': 'Foldable',
  'gallery.pause': 'Pause slideshow',
  'gallery.paused': 'Paused',
  'gallery.platform.label': 'Platform',
  'gallery.platform.ios': 'iOS',
  'gallery.platform.android': 'Android',
  'gallery.goTo': 'Show',

  'safety.title': 'Your privacy stays in your hands',
  'safety.subtitle': 'Nomi is built so you decide who sees you and who can reach you.',
  'safety.1.title': 'Approximate distance only',
  'safety.1.body': 'Others see roughly how far away you are, never your exact location.',
  'safety.2.title': 'You choose who can reach you',
  'safety.2.body': 'Hide from Nearby, limit who can message you and hide your online status.',
  'safety.3.title': 'Block anyone, any time',
  'safety.3.body': 'Block someone from their profile or straight from the chat.',
  'safety.4.title': 'Your devices, approved by you',
  'safety.4.body': 'A new phone needs approval from one you are already signed in on, or an email code.',
  'safety.5.title': 'Adults only',
  'safety.5.body': 'Nomi is for people aged 18 and over.',

  'faq.title': 'Questions',
  'faq.1.q': 'Is Nomi free?',
  'faq.1.a': 'Yes. Nomi is free to download and use.',
  'faq.2.q': 'Is Nomi only for dating?',
  'faq.2.a':
    'No. You choose what you are looking for: friends, a language partner, a travel or hiking buddy, or more. Your choice shapes who you see first.',
  'faq.3.q': 'Who can see my exact location?',
  'faq.3.a':
    'Nobody. Other people only see an approximate distance, and you can hide from Nearby whenever you like.',
  'faq.4.q': 'Can I delete my account?',
  'faq.4.a': 'Yes. You can delete your account and data at any time.',
  'faq.5.q': 'Where is Nomi available?',
  'faq.5.a': 'Nomi is starting in Phnom Penh and is available on iPhone and Android.',

  'cta.title': 'Your next friend might be around the corner',
  'cta.subtitle': 'Download Nomi and say hello.',

  'footer.privacy': 'Privacy',
  'footer.terms': 'Terms',
  'footer.support': 'Support',
  'footer.deleteAccount': 'Delete account',
  'footer.childSafety': 'Child safety',
  'footer.rights': 'All rights reserved.',
  'footer.language': 'Language',

  'phone.alt.discovery': 'Nomi Nearby screen showing people close to you',
  'phone.alt.lookingFor': 'Choosing what you are looking for in Nomi',
  'phone.alt.chat': 'A Nomi chat with photos and voice notes',
  'phone.alt.profile': 'A Nomi profile with photos and interests',
  'phone.alt.privacy': 'Nomi privacy and safety settings',
};

const km: Record<keyof typeof en, string> = {
  'meta.title': 'Nomi៖ ជួបមនុស្សពិតៗនៅក្បែរអ្នក',
  'meta.description':
    'ជួបមនុស្សពិតៗនៅក្បែរអ្នក ជជែកដោយរូបថត និងសារជាសំឡេង ហើយណាត់ជួបគ្នា។',

  'nav.features': 'មុខងារ',
  'nav.safety': 'សុវត្ថិភាព',
  'nav.faq': 'សំណួរ',
  'nav.download': 'ទាញយកកម្មវិធី',

  'hero.eyebrow': 'មាននៅភ្នំពេញហើយ',
  'hero.title': 'ជួបមនុស្សពិតៗនៅក្បែរអ្នក',
  // Draft Khmer: needs native speaker review (hero.title.*, hero.bubble.*, hero.safetyLink, hero.duo.alt, hero.chat.alt).
  'hero.title.lead': 'ជួបមនុស្សពិតៗ',
  'hero.title.accent': 'នៅក្បែរអ្នក',
  'hero.bubble.in': 'សួស្ដី! ទៅផឹកកាហ្វេជិត RUPP ទេ? ☕',
  'hero.bubble.out': 'បាន! ថ្ងៃសៅរ៍ខ្ញុំទំនេរ 😊',
  'hero.safetyLink': 'របៀបដែល Nomi ការពារសុវត្ថិភាពអ្នក',
  'hero.duo.alt': 'Nomi លើ iPhone Duo ដែលបត់ពាក់កណ្ដាល៖ បញ្ជី «នៅក្បែរ» នៅក្បែរប្រវត្តិរូបរបស់ Aliza',
  'hero.chat.alt': 'ការជជែកក្នុង Nomi ជាមួយ Jonas Berg៖ ដំបូន្មានអំពីផ្លូវ និងរូបថតឆ្នេរ',
  'hero.subtitle':
    'ប្រាប់ថាអ្នកកំពុងរកអ្វី មិត្តភក្តិ ដៃគូរៀនភាសា ឬដៃគូដើរភ្នំ ហើយប្រែក្លាយការនិយាយសួស្ដីខ្លីៗ ទៅជាការណាត់ជួបពិតប្រាកដ។',

  'store.appStore.alt': 'ទាញយកនៅលើ App Store',
  'store.play.alt': 'ទាញយកនៅលើ Google Play',

  'how.title': 'Nomi ដំណើរការយ៉ាងដូចម្ដេច',
  'how.1.title': 'ប្រាប់ថាអ្នកកំពុងរកអ្វី',
  'how.1.body': 'មិត្តភក្តិ ដៃគូរៀនភាសា ដៃគូធ្វើដំណើរ និងច្រើនទៀត។ ជ្រើសរើសចំណង់ចំណូលចិត្តរបស់អ្នកផងដែរ។',
  'how.2.title': 'មើលថាអ្នកណានៅក្បែរ',
  'how.2.body': 'មើលមនុស្សនៅជុំវិញអ្នក ជាមួយចម្ងាយប្រហាក់ប្រហែល និងចំណង់ចំណូលចិត្តដូចគ្នា។',
  'how.3.title': 'និយាយសួស្ដី',
  'how.3.body': 'ជជែកដោយរូបថត និងសារជាសំឡេង ហើយហៅទូរសព្ទមុនពេលជួបគ្នា។',

  'features.title': 'អ្វីៗដែលអ្នកត្រូវការ ដើម្បីចាប់ផ្ដើមសន្ទនា',
  'features.discover.title': 'ស្វែងរកមនុស្សនៅក្បែរ',
  'features.discover.body':
    'មើលមនុស្សនៅជុំវិញអ្នក ជាមួយចម្ងាយប្រហាក់ប្រហែល។ ច្រោះតាមចម្ងាយ និងភេទ ហើយទទួលការណែនាំតាមចំណង់ចំណូលចិត្តដូចគ្នា។',
  'features.lookingFor.title': 'ប្រាប់ពីអ្វីដែលអ្នកចង់បាន',
  'features.lookingFor.body':
    'មិត្តភក្តិ ដៃគូរៀនភាសា ដៃគូធ្វើដំណើរ ឬដៃគូដើរភ្នំ៖ ជ្រើសរើសគោលបំណងរបស់អ្នក ដើម្បីឱ្យមនុស្សដែលត្រូវគ្នារកឃើញអ្នកមុនគេ។',
  'features.chat.title': 'ជជែកតាមរបៀបដែលអ្នកចូលចិត្ត',
  'features.chat.body':
    'ផ្ញើសារលឿន និងភ្លាមៗ ជាមួយរូបថត សារជាសំឡេង ការឆ្លើយតប ការដឹងពេលសារត្រូវបានអាន និងការជជែកជាក្រុម។',
  'features.profile.title': 'ប្រវត្តិរូបដែលជាខ្លួនអ្នក',
  'features.profile.body':
    'រូបថតល្អៗ ចំណង់ចំណូលចិត្ត និងការពិពណ៌នាខ្លី។ ចែករំលែកកូដ QR ឬកូដអ្នកប្រើ Nomi ដើម្បីបន្ថែមមិត្តភក្តិភ្លាមៗ។',

  // Draft Khmer: needs native speaker review (features.privacy.*, gallery.*).
  'features.privacy.title': 'ឯកជនភាពដែលអ្នកគ្រប់គ្រង',
  'features.privacy.body':
    'ជ្រើសរើសថាអ្នកណាអាចរកឃើញអ្នក អ្នកណាអាចផ្ញើសារមកអ្នក និងថាតើគេឃើញអ្នកកំពុងអនឡាញឬអត់។',
  'gallery.tab.discover': 'នៅក្បែរ',
  'gallery.tab.lookingFor': 'កំពុងស្វែងរក',
  'gallery.tab.chat': 'ជជែក',
  'gallery.tab.profile': 'ប្រវត្តិរូប',
  'gallery.tab.privacy': 'ឯកជនភាព',
  'gallery.device.label': 'បង្ហាញលើ',
  'gallery.device.phone': 'ទូរសព្ទ',
  'gallery.device.tablet': 'ថេប្លេត',
  'gallery.device.foldable': 'ទូរសព្ទបត់',
  'gallery.pause': 'ផ្អាកការបង្ហាញ',
  'gallery.paused': 'បានផ្អាក',
  'gallery.platform.label': 'ប្រព័ន្ធ',
  'gallery.platform.ios': 'iOS',
  'gallery.platform.android': 'Android',
  'gallery.goTo': 'បង្ហាញ',

  'safety.title': 'ឯកជនភាពរបស់អ្នក ស្ថិតក្នុងដៃអ្នក',
  'safety.subtitle': 'Nomi ត្រូវបានបង្កើតឡើង ដើម្បីឱ្យអ្នកសម្រេចថាអ្នកណាឃើញអ្នក និងអ្នកណាអាចទាក់ទងអ្នកបាន។',
  'safety.1.title': 'បង្ហាញតែចម្ងាយប្រហាក់ប្រហែល',
  'safety.1.body': 'អ្នកដទៃឃើញតែចម្ងាយប្រហាក់ប្រហែល មិនដែលឃើញទីតាំងពិតប្រាកដរបស់អ្នកឡើយ។',
  'safety.2.title': 'អ្នកជ្រើសរើសថាអ្នកណាអាចទាក់ទងអ្នក',
  'safety.2.body': 'លាក់ខ្លួនពី «នៅក្បែរ» កំណត់អ្នកដែលអាចផ្ញើសារមកអ្នក និងលាក់ស្ថានភាពអនឡាញ។',
  'safety.3.title': 'បិទនរណាម្នាក់ គ្រប់ពេល',
  'safety.3.body': 'បិទនរណាម្នាក់ពីប្រវត្តិរូប ឬពីការជជែកផ្ទាល់។',
  'safety.4.title': 'ទូរសព្ទរបស់អ្នក អនុញ្ញាតដោយអ្នក',
  'safety.4.body': 'ទូរសព្ទថ្មីត្រូវតែទទួលការអនុញ្ញាតពីទូរសព្ទដែលអ្នកបានចូលរួចហើយ ឬដោយកូដតាមអ៊ីមែល។',
  'safety.5.title': 'សម្រាប់មនុស្សពេញវ័យប៉ុណ្ណោះ',
  'safety.5.body': 'Nomi សម្រាប់មនុស្សអាយុ ១៨ ឆ្នាំឡើងទៅ។',

  'faq.title': 'សំណួរ',
  'faq.1.q': 'តើ Nomi ឥតគិតថ្លៃទេ?',
  'faq.1.a': 'បាទ/ចាស។ Nomi ឥតគិតថ្លៃក្នុងការទាញយក និងប្រើប្រាស់។',
  'faq.2.q': 'តើ Nomi សម្រាប់តែការណាត់ជួបស្នេហាទេ?',
  'faq.2.a':
    'ទេ។ អ្នកជ្រើសរើសថាអ្នកកំពុងរកអ្វី៖ មិត្តភក្តិ ដៃគូរៀនភាសា ដៃគូធ្វើដំណើរ ឬដៃគូដើរភ្នំ។ ជម្រើសរបស់អ្នកកំណត់ថាអ្នកណាបង្ហាញមុនគេ។',
  'faq.3.q': 'តើអ្នកណាអាចឃើញទីតាំងពិតប្រាកដរបស់ខ្ញុំ?',
  'faq.3.a': 'គ្មាននរណាម្នាក់ទេ។ អ្នកដទៃឃើញតែចម្ងាយប្រហាក់ប្រហែល ហើយអ្នកអាចលាក់ខ្លួនពី «នៅក្បែរ» គ្រប់ពេល។',
  'faq.4.q': 'តើខ្ញុំអាចលុបគណនីរបស់ខ្ញុំបានទេ?',
  'faq.4.a': 'បាន។ អ្នកអាចលុបគណនី និងទិន្នន័យរបស់អ្នកបានគ្រប់ពេល។',
  'faq.5.q': 'តើ Nomi មាននៅទីណាខ្លះ?',
  'faq.5.a': 'Nomi ចាប់ផ្ដើមនៅភ្នំពេញ ហើយមាននៅលើ iPhone និង Android។',

  'cta.title': 'មិត្តភក្តិថ្មីរបស់អ្នក ប្រហែលនៅក្បែរនេះទេ',
  'cta.subtitle': 'ទាញយក Nomi ហើយនិយាយសួស្ដី។',

  'footer.privacy': 'ឯកជនភាព',
  'footer.terms': 'លក្ខខណ្ឌ',
  'footer.support': 'ជំនួយ',
  'footer.deleteAccount': 'លុបគណនី',
  'footer.childSafety': 'សុវត្ថិភាពកុមារ',
  'footer.rights': 'រក្សាសិទ្ធិគ្រប់យ៉ាង។',
  'footer.language': 'ភាសា',

  'phone.alt.discovery': 'អេក្រង់ «នៅក្បែរ» របស់ Nomi បង្ហាញមនុស្សនៅជិតអ្នក',
  'phone.alt.lookingFor': 'ការជ្រើសរើសអ្វីដែលអ្នកកំពុងរកនៅក្នុង Nomi',
  'phone.alt.chat': 'ការជជែកនៅក្នុង Nomi ជាមួយរូបថត និងសារជាសំឡេង',
  'phone.alt.profile': 'ប្រវត្តិរូប Nomi ជាមួយរូបថត និងចំណង់ចំណូលចិត្ត',
  'phone.alt.privacy': 'ការកំណត់ឯកជនភាព និងសុវត្ថិភាពរបស់ Nomi',
};

export const ui = { en, km } as const;
export type UiKey = keyof typeof en;

export function useTranslations(lang: Lang) {
  return (key: UiKey) => ui[lang][key] ?? ui[defaultLang][key];
}

/** Path of the home page for a language: `/` for English, `/km` for Khmer. */
export function homePath(lang: Lang) {
  return lang === defaultLang ? '/' : `/${lang}`;
}
