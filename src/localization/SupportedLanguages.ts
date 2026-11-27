import {
  SupportedLanguage,
  SupportedLanguageCode,
} from './LanguageTypes';

export const supportedLanguages: SupportedLanguage[] = [
  {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    searchTerms: ['english', 'en'],
    enabled: true,
  },
  {
    code: 'as',
    englishName: 'Assamese',
    nativeName: 'অসমীয়া',
    searchTerms: ['assamese', 'asamiya', 'অসমীয়া', 'as'],
    enabled: true,
  },
  {
    code: 'bn',
    englishName: 'Bengali',
    nativeName: 'বাংলা',
    searchTerms: ['bengali', 'bangla', 'বাংলা', 'bn'],
    enabled: true,
  },
  {
    code: 'brx',
    englishName: 'Bodo',
    nativeName: 'बड़ो',
    searchTerms: ['bodo', 'बड़ो', 'brx'],
    enabled: true,
  },
  {
    code: 'doi',
    englishName: 'Dogri',
    nativeName: 'डोगरी',
    searchTerms: ['dogri', 'डोगरी', 'doi'],
    enabled: true,
  },
  {
    code: 'gu',
    englishName: 'Gujarati',
    nativeName: 'ગુજરાતી',
    searchTerms: ['gujarati', 'ગુજરાતી', 'gu'],
    enabled: true,
  },
  {
    code: 'hi',
    englishName: 'Hindi',
    nativeName: 'हिन्दी',
    searchTerms: ['hindi', 'हिन्दी', 'हिंदी', 'hi'],
    enabled: true,
  },
  {
    code: 'kn',
    englishName: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    searchTerms: ['kannada', 'ಕನ್ನಡ', 'kn'],
    enabled: true,
  },
  {
    code: 'ks',
    englishName: 'Kashmiri',
    nativeName: 'کٲشُر',
    searchTerms: ['kashmiri', 'koshur', 'کٲشُر', 'ks'],
    enabled: true,
    isRightToLeft: true,
  },
  {
    code: 'kok',
    englishName: 'Konkani',
    nativeName: 'कोंकणी',
    searchTerms: ['konkani', 'कोंकणी', 'kok'],
    enabled: true,
  },
  {
    code: 'mai',
    englishName: 'Maithili',
    nativeName: 'मैथिली',
    searchTerms: ['maithili', 'मैथिली', 'mai'],
    enabled: true,
  },
  {
    code: 'ml',
    englishName: 'Malayalam',
    nativeName: 'മലയാളം',
    searchTerms: ['malayalam', 'മലയാളം', 'ml'],
    enabled: true,
  },
  {
    code: 'mni',
    englishName: 'Manipuri',
    nativeName: 'মৈতৈলোন্',
    searchTerms: ['manipuri', 'meitei', 'মৈতৈলোন্', 'mni'],
    enabled: true,
  },
  {
    code: 'mr',
    englishName: 'Marathi',
    nativeName: 'मराठी',
    searchTerms: ['marathi', 'मराठी', 'mr'],
    enabled: true,
  },
  {
    code: 'ne',
    englishName: 'Nepali',
    nativeName: 'नेपाली',
    searchTerms: ['nepali', 'नेपाली', 'ne'],
    enabled: true,
  },
  {
    code: 'or',
    englishName: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    searchTerms: ['odia', 'oriya', 'ଓଡ଼ିଆ', 'or'],
    enabled: true,
  },
  {
    code: 'pa',
    englishName: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    searchTerms: ['punjabi', 'ਪੰਜਾਬੀ', 'pa'],
    enabled: true,
  },
  {
    code: 'sa',
    englishName: 'Sanskrit',
    nativeName: 'संस्कृतम्',
    searchTerms: ['sanskrit', 'संस्कृतम्', 'sa'],
    enabled: true,
  },
  {
    code: 'sat',
    englishName: 'Santali',
    nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ',
    searchTerms: ['santali', 'ᱥᱟᱱᱛᱟᱲᱤ', 'sat'],
    enabled: true,
  },
  {
    code: 'sd',
    englishName: 'Sindhi',
    nativeName: 'سنڌي',
    searchTerms: ['sindhi', 'سنڌي', 'sd'],
    enabled: true,
    isRightToLeft: true,
  },
  {
    code: 'ta',
    englishName: 'Tamil',
    nativeName: 'தமிழ்',
    searchTerms: ['tamil', 'தமிழ்', 'ta'],
    enabled: true,
  },
  {
    code: 'te',
    englishName: 'Telugu',
    nativeName: 'తెలుగు',
    searchTerms: ['telugu', 'తెలుగు', 'te'],
    enabled: true,
  },
  {
    code: 'ur',
    englishName: 'Urdu',
    nativeName: 'اردو',
    searchTerms: ['urdu', 'اردو', 'ur'],
    enabled: true,
    isRightToLeft: true,
  },
  {
    code: 'ar',
    englishName: 'Arabic',
    nativeName: 'العربية',
    searchTerms: ['arabic', 'العربية', 'ar'],
    enabled: true,
    isRightToLeft: true,
  },
];

export function getLanguageByCode(
  languageCode: SupportedLanguageCode,
): SupportedLanguage | undefined {
  return supportedLanguages.find(
    language =>
      language.code === languageCode &&
      language.enabled,
  );
}