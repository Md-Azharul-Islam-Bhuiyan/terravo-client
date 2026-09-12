import { isValidPhoneNumber, parsePhoneNumberFromString, CountryCode } from 'libphonenumber-js';

export interface Country {
  code: string;       // ISO 3166-1 alpha-2 (e.g. "US", "BD", "GB")
  name: string;       // Full English name (e.g. "United States", "Bangladesh")
  dialCode: string;   // Calling code with leading plus (e.g. "+1", "+880")
  flag: string;       // Unicode flag emoji
  placeholder?: string; // Example placeholder for national phone number
}

// Unicode regional indicator flag generator
export function getFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return '🌐';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

// High-definition CDN flag URL (reliable on all operating systems including Windows)
export function getFlagUrl(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return '';
  return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
}

export const COUNTRIES: Country[] = [
  { code: 'AF', name: 'Afghanistan', dialCode: '+93', flag: '🇦🇫', placeholder: '70 123 4567' },
  { code: 'AL', name: 'Albania', dialCode: '+355', flag: '🇦🇱', placeholder: '67 123 4567' },
  { code: 'DZ', name: 'Algeria', dialCode: '+213', flag: '🇩🇿', placeholder: '551 23 45 67' },
  { code: 'AD', name: 'Andorra', dialCode: '+376', flag: '🇦🇩', placeholder: '312 345' },
  { code: 'AO', name: 'Angola', dialCode: '+244', flag: '🇦🇴', placeholder: '923 123 456' },
  { code: 'AR', name: 'Argentina', dialCode: '+54', flag: '🇦🇷', placeholder: '11 2345-6789' },
  { code: 'AM', name: 'Armenia', dialCode: '+374', flag: '🇦🇲', placeholder: '77 123456' },
  { code: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺', placeholder: '412 345 678' },
  { code: 'AT', name: 'Austria', dialCode: '+43', flag: '🇦🇹', placeholder: '664 123456' },
  { code: 'AZ', name: 'Azerbaijan', dialCode: '+994', flag: '🇦🇿', placeholder: '50 123 45 67' },
  { code: 'BH', name: 'Bahrain', dialCode: '+973', flag: '🇧🇭', placeholder: '3600 1234' },
  { code: 'BD', name: 'Bangladesh', dialCode: '+880', flag: '🇧🇩', placeholder: '1712-345678' },
  { code: 'BY', name: 'Belarus', dialCode: '+375', flag: '🇧🇾', placeholder: '29 123-45-67' },
  { code: 'BE', name: 'Belgium', dialCode: '+32', flag: '🇧🇪', placeholder: '470 12 34 56' },
  { code: 'BZ', name: 'Belize', dialCode: '+501', flag: '🇧🇿', placeholder: '610-1234' },
  { code: 'BJ', name: 'Benin', dialCode: '+229', flag: '🇧🇯', placeholder: '90 01 23 45' },
  { code: 'BT', name: 'Bhutan', dialCode: '+975', flag: '🇧🇹', placeholder: '17 12 34 56' },
  { code: 'BO', name: 'Bolivia', dialCode: '+591', flag: '🇧🇴', placeholder: '71234567' },
  { code: 'BA', name: 'Bosnia and Herzegovina', dialCode: '+387', flag: '🇧🇦', placeholder: '61 123 456' },
  { code: 'BW', name: 'Botswana', dialCode: '+267', flag: '🇧🇼', placeholder: '71 234 567' },
  { code: 'BR', name: 'Brazil', dialCode: '+55', flag: '🇧🇷', placeholder: '11 91234-5678' },
  { code: 'BN', name: 'Brunei', dialCode: '+673', flag: '🇧🇳', placeholder: '712 3456' },
  { code: 'BG', name: 'Bulgaria', dialCode: '+359', flag: '🇧🇬', placeholder: '88 123 4567' },
  { code: 'KH', name: 'Cambodia', dialCode: '+855', flag: '🇰🇭', placeholder: '12 345 678' },
  { code: 'CM', name: 'Cameroon', dialCode: '+237', flag: '🇨🇲', placeholder: '6 71 23 45 67' },
  { code: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦', placeholder: '(555) 123-4567' },
  { code: 'CL', name: 'Chile', dialCode: '+56', flag: '🇨🇱', placeholder: '9 1234 5678' },
  { code: 'CN', name: 'China', dialCode: '+86', flag: '🇨🇳', placeholder: '138 0013 8000' },
  { code: 'CO', name: 'Colombia', dialCode: '+57', flag: '🇨🇴', placeholder: '300 123 4567' },
  { code: 'CR', name: 'Costa Rica', dialCode: '+506', flag: '🇨🇷', placeholder: '8312 3456' },
  { code: 'HR', name: 'Croatia', dialCode: '+385', flag: '🇭🇷', placeholder: '91 123 4567' },
  { code: 'CU', name: 'Cuba', dialCode: '+53', flag: '🇨🇺', placeholder: '5 1234567' },
  { code: 'CY', name: 'Cyprus', dialCode: '+357', flag: '🇨🇾', placeholder: '96 123456' },
  { code: 'CZ', name: 'Czech Republic', dialCode: '+420', flag: '🇨🇿', placeholder: '601 123 456' },
  { code: 'DK', name: 'Denmark', dialCode: '+45', flag: '🇩🇰', placeholder: '20 12 34 56' },
  { code: 'DO', name: 'Dominican Republic', dialCode: '+1', flag: '🇩🇴', placeholder: '(809) 234-5678' },
  { code: 'EC', name: 'Ecuador', dialCode: '+593', flag: '🇪🇨', placeholder: '99 123 4567' },
  { code: 'EG', name: 'Egypt', dialCode: '+20', flag: '🇪🇬', placeholder: '100 123 4567' },
  { code: 'EE', name: 'Estonia', dialCode: '+372', flag: '🇪🇪', placeholder: '5123 4567' },
  { code: 'ET', name: 'Ethiopia', dialCode: '+251', flag: '🇪🇹', placeholder: '91 123 4567' },
  { code: 'FI', name: 'Finland', dialCode: '+358', flag: '🇫🇮', placeholder: '40 1234567' },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷', placeholder: '6 12 34 56 78' },
  { code: 'GE', name: 'Georgia', dialCode: '+995', flag: '🇬🇪', placeholder: '555 12 34 56' },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪', placeholder: '151 12345678' },
  { code: 'GH', name: 'Ghana', dialCode: '+233', flag: '🇬🇭', placeholder: '24 123 4567' },
  { code: 'GR', name: 'Greece', dialCode: '+30', flag: '🇬🇷', placeholder: '691 234 5678' },
  { code: 'HK', name: 'Hong Kong', dialCode: '+852', flag: '🇭🇰', placeholder: '5123 4567' },
  { code: 'HU', name: 'Hungary', dialCode: '+36', flag: '🇭🇺', placeholder: '20 123 4567' },
  { code: 'IS', name: 'Iceland', dialCode: '+354', flag: '🇮🇸', placeholder: '612 3456' },
  { code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳', placeholder: '98123 45678' },
  { code: 'ID', name: 'Indonesia', dialCode: '+62', flag: '🇮🇩', placeholder: '812-345-678' },
  { code: 'IR', name: 'Iran', dialCode: '+98', flag: '🇮🇷', placeholder: '912 345 6789' },
  { code: 'IQ', name: 'Iraq', dialCode: '+964', flag: '🇮🇶', placeholder: '790 123 4567' },
  { code: 'IE', name: 'Ireland', dialCode: '+353', flag: '🇮🇪', placeholder: '85 123 4567' },
  { code: 'IL', name: 'Israel', dialCode: '+972', flag: '🇮🇱', placeholder: '50-123-4567' },
  { code: 'IT', name: 'Italy', dialCode: '+39', flag: '🇮🇹', placeholder: '312 345 6789' },
  { code: 'JM', name: 'Jamaica', dialCode: '+1', flag: '🇯🇲', placeholder: '(876) 234-5678' },
  { code: 'JP', name: 'Japan', dialCode: '+81', flag: '🇯🇵', placeholder: '90-1234-5678' },
  { code: 'JO', name: 'Jordan', dialCode: '+962', flag: '🇯🇴', placeholder: '7 9012 3456' },
  { code: 'KZ', name: 'Kazakhstan', dialCode: '+7', flag: '🇰🇿', placeholder: '701 123 4567' },
  { code: 'KE', name: 'Kenya', dialCode: '+254', flag: '🇰🇪', placeholder: '712 345678' },
  { code: 'KW', name: 'Kuwait', dialCode: '+965', flag: '🇰🇼', placeholder: '5001 2345' },
  { code: 'KG', name: 'Kyrgyzstan', dialCode: '+996', flag: '🇰🇬', placeholder: '700 123 456' },
  { code: 'LV', name: 'Latvia', dialCode: '+371', flag: '🇱🇻', placeholder: '21 234 567' },
  { code: 'LB', name: 'Lebanon', dialCode: '+961', flag: '🇱🇧', placeholder: '70 123 456' },
  { code: 'LY', name: 'Libya', dialCode: '+218', flag: '🇱🇾', placeholder: '91 123 4567' },
  { code: 'LT', name: 'Lithuania', dialCode: '+370', flag: '🇱🇹', placeholder: '612 34567' },
  { code: 'LU', name: 'Luxembourg', dialCode: '+352', flag: '🇱🇺', placeholder: '621 123 456' },
  { code: 'MY', name: 'Malaysia', dialCode: '+60', flag: '🇲🇾', placeholder: '12-345 6789' },
  { code: 'MV', name: 'Maldives', dialCode: '+960', flag: '🇲🇻', placeholder: '771-2345' },
  { code: 'MT', name: 'Malta', dialCode: '+356', flag: '🇲🇹', placeholder: '7912 3456' },
  { code: 'MX', name: 'Mexico', dialCode: '+52', flag: '🇲🇽', placeholder: '55 1234 5678' },
  { code: 'MD', name: 'Moldova', dialCode: '+373', flag: '🇲🇩', placeholder: '68 123 456' },
  { code: 'MC', name: 'Monaco', dialCode: '+377', flag: '🇲🇨', placeholder: '6 12 34 56 78' },
  { code: 'MN', name: 'Mongolia', dialCode: '+976', flag: '🇲🇳', placeholder: '8812 3456' },
  { code: 'ME', name: 'Montenegro', dialCode: '+382', flag: '🇲🇪', placeholder: '67 123 456' },
  { code: 'MA', name: 'Morocco', dialCode: '+212', flag: '🇲🇦', placeholder: '612-345678' },
  { code: 'MM', name: 'Myanmar', dialCode: '+95', flag: '🇲🇲', placeholder: '9 123 456 789' },
  { code: 'NP', name: 'Nepal', dialCode: '+977', flag: '🇳🇵', placeholder: '984-1234567' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', flag: '🇳🇱', placeholder: '6 12345678' },
  { code: 'NZ', name: 'New Zealand', dialCode: '+64', flag: '🇳🇿', placeholder: '21 123 4567' },
  { code: 'NG', name: 'Nigeria', dialCode: '+234', flag: '🇳🇬', placeholder: '802 123 4567' },
  { code: 'NO', name: 'Norway', dialCode: '+47', flag: '🇳🇴', placeholder: '412 34 567' },
  { code: 'OM', name: 'Oman', dialCode: '+968', flag: '🇴🇲', placeholder: '9123 4567' },
  { code: 'PK', name: 'Pakistan', dialCode: '+92', flag: '🇵🇰', placeholder: '301 2345678' },
  { code: 'PS', name: 'Palestine', dialCode: '+970', flag: '🇵🇸', placeholder: '599 123 456' },
  { code: 'PA', name: 'Panama', dialCode: '+507', flag: '🇵🇦', placeholder: '6123-4567' },
  { code: 'PY', name: 'Paraguay', dialCode: '+595', flag: '🇵🇾', placeholder: '981 123456' },
  { code: 'PE', name: 'Peru', dialCode: '+51', flag: '🇵🇪', placeholder: '912 345 678' },
  { code: 'PH', name: 'Philippines', dialCode: '+63', flag: '🇵🇭', placeholder: '917 123 4567' },
  { code: 'PL', name: 'Poland', dialCode: '+48', flag: '🇵🇱', placeholder: '512 345 678' },
  { code: 'PT', name: 'Portugal', dialCode: '+351', flag: '🇵🇹', placeholder: '912 345 678' },
  { code: 'QA', name: 'Qatar', dialCode: '+974', flag: '🇶🇦', placeholder: '3312 3456' },
  { code: 'RO', name: 'Romania', dialCode: '+40', flag: '🇷🇴', placeholder: '712 345 678' },
  { code: 'RU', name: 'Russia', dialCode: '+7', flag: '🇷🇺', placeholder: '912 345-67-89' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966', flag: '🇸🇦', placeholder: '50 123 4567' },
  { code: 'RS', name: 'Serbia', dialCode: '+381', flag: '🇷🇸', placeholder: '60 1234567' },
  { code: 'SG', name: 'Singapore', dialCode: '+65', flag: '🇸🇬', placeholder: '8123 4567' },
  { code: 'SK', name: 'Slovakia', dialCode: '+421', flag: '🇸🇰', placeholder: '912 345 678' },
  { code: 'SI', name: 'Slovenia', dialCode: '+386', flag: '🇸🇮', placeholder: '31 234 567' },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', flag: '🇿🇦', placeholder: '71 123 4567' },
  { code: 'KR', name: 'South Korea', dialCode: '+82', flag: '🇰🇷', placeholder: '10-1234-5678' },
  { code: 'ES', name: 'Spain', dialCode: '+34', flag: '🇪🇸', placeholder: '612 34 56 78' },
  { code: 'LK', name: 'Sri Lanka', dialCode: '+94', flag: '🇱🇰', placeholder: '71 234 5678' },
  { code: 'SE', name: 'Sweden', dialCode: '+46', flag: '🇸🇪', placeholder: '70 123 45 67' },
  { code: 'CH', name: 'Switzerland', dialCode: '+41', flag: '🇨🇭', placeholder: '78 123 45 67' },
  { code: 'TW', name: 'Taiwan', dialCode: '+886', flag: '🇹🇼', placeholder: '912 345 678' },
  { code: 'TH', name: 'Thailand', dialCode: '+66', flag: '🇹🇭', placeholder: '81 234 5678' },
  { code: 'TN', name: 'Tunisia', dialCode: '+216', flag: '🇹🇳', placeholder: '20 123 456' },
  { code: 'TR', name: 'Turkey', dialCode: '+90', flag: '🇹🇷', placeholder: '501 234 56 78' },
  { code: 'UG', name: 'Uganda', dialCode: '+256', flag: '🇺🇬', placeholder: '712 345678' },
  { code: 'UA', name: 'Ukraine', dialCode: '+380', flag: '🇺🇦', placeholder: '50 123 4567' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: '🇦🇪', placeholder: '50 123 4567' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧', placeholder: '7911 123456' },
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸', placeholder: '(555) 123-4567' },
  { code: 'UY', name: 'Uruguay', dialCode: '+598', flag: '🇺🇾', placeholder: '91 234 567' },
  { code: 'UZ', name: 'Uzbekistan', dialCode: '+998', flag: '🇺🇿', placeholder: '90 123 45 67' },
  { code: 'VE', name: 'Venezuela', dialCode: '+58', flag: '🇻🇪', placeholder: '412 1234567' },
  { code: 'VN', name: 'Vietnam', dialCode: '+84', flag: '🇻🇳', placeholder: '91 234 56 78' },
  { code: 'ZW', name: 'Zimbabwe', dialCode: '+263', flag: '🇿🇼', placeholder: '71 234 5678' },
];

export const DEFAULT_COUNTRY: Country =
  COUNTRIES.find((c) => c.code === 'US') || COUNTRIES[0];

// Lookup by code e.g. "US", "BD"
export function findCountryByCode(code?: string | null): Country | undefined {
  if (!code) return undefined;
  const upper = code.trim().toUpperCase();
  return COUNTRIES.find((c) => c.code === upper);
}

// Lookup by country name e.g. "United States", "Bangladesh"
export function findCountryByName(name?: string | null): Country | undefined {
  if (!name) return undefined;
  const clean = name.trim().toLowerCase();
  return COUNTRIES.find(
    (c) =>
      c.name.toLowerCase() === clean ||
      c.code.toLowerCase() === clean,
  );
}

// Lookup by dial code e.g. "+880", "+1"
export function findCountryByDialCode(dialCode?: string | null): Country | undefined {
  if (!dialCode) return undefined;
  const clean = dialCode.startsWith('+') ? dialCode : `+${dialCode}`;
  return COUNTRIES.find((c) => c.dialCode === clean);
}

// Parse an existing phone string to extract country and national number
export function parsePhoneWithCountry(phone?: string | null): {
  country?: Country;
  nationalNumber: string;
} {
  if (!phone) return { nationalNumber: '' };

  const trimmed = phone.trim();

  // Try libphonenumber parsing first
  try {
    const parsed = parsePhoneNumberFromString(trimmed);
    if (parsed && parsed.country) {
      const country = findCountryByCode(parsed.country);
      if (country) {
        return {
          country,
          nationalNumber: parsed.nationalNumber || '',
        };
      }
    }
  } catch {
    // fallback below
  }

  // Fallback: search by dial code prefix
  if (trimmed.startsWith('+')) {
    // Sort countries by dial code length descending (+880 before +8)
    const sorted = [...COUNTRIES].sort(
      (a, b) => b.dialCode.length - a.dialCode.length,
    );
    for (const c of sorted) {
      if (trimmed.startsWith(c.dialCode)) {
        return {
          country: c,
          nationalNumber: trimmed.slice(c.dialCode.length).trim(),
        };
      }
    }
  }

  return { nationalNumber: trimmed };
}

/**
 * Validate phone number strictly according to the selected country code.
 * Returns { isValid: boolean, error?: string, formatted?: string }
 */
export function validatePhoneNumberByCountry(
  phone: string,
  countryCode?: string,
): {
  isValid: boolean;
  error?: string;
  formatted?: string;
} {
  if (!phone || !phone.trim()) {
    return { isValid: true }; // optional if empty
  }

  const clean = phone.trim();

  try {
    const cCode = (countryCode || 'US').toUpperCase() as CountryCode;
    const parsed = parsePhoneNumberFromString(clean, cCode);

    if (!parsed) {
      return {
        isValid: false,
        error: `Please enter a valid phone number for ${countryCode || 'the selected country'}.`,
      };
    }

    if (parsed.isValid()) {
      return {
        isValid: true,
        formatted: parsed.format('INTERNATIONAL'),
      };
    }

    // If not completely valid, provide clear feedback
    return {
      isValid: false,
      error: `Incomplete or invalid phone number for ${countryCode || 'the selected country'}.`,
    };
  } catch {
    // Fallback regex if libphonenumber threw an error
    const digitsOnly = clean.replace(/\D/g, '');
    if (digitsOnly.length >= 7 && digitsOnly.length <= 15) {
      return { isValid: true };
    }
    return {
      isValid: false,
      error: 'Please enter a valid phone number (7-15 digits).',
    };
  }
}

/**
 * Multi-tier client IP geolocation detector:
 * 1. Checks sessionStorage cache
 * 2. Checks https://ipwho.is/ (returns { country_code, country, calling_code })
 * 3. Fallback: https://api.country.is/ (returns { country })
 * 4. Fallback: browser timezone heuristic
 */
export async function detectUserCountry(): Promise<Country> {
  if (typeof window === 'undefined') return DEFAULT_COUNTRY;

  // 1. Check Session Cache
  try {
    const cachedCode = sessionStorage.getItem('terravo_detected_country');
    if (cachedCode) {
      const match = findCountryByCode(cachedCode);
      if (match) return match;
    }
  } catch {
    // ignore storage error
  }

  // 2. Query ipwho.is (fast, HTTPS, free, provides country_code and dial code)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch('https://ipwho.is/', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.country_code) {
        const found = findCountryByCode(data.country_code);
        if (found) {
          try {
            sessionStorage.setItem('terravo_detected_country', found.code);
          } catch {
            // ignore
          }
          return found;
        }
      }
    }
  } catch {
    // continue to fallback
  }

  // 3. Fallback: api.country.is
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const res = await fetch('https://api.country.is/', {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.country) {
        const found = findCountryByCode(data.country);
        if (found) {
          try {
            sessionStorage.setItem('terravo_detected_country', found.code);
          } catch {
            // ignore
          }
          return found;
        }
      }
    }
  } catch {
    // continue to fallback
  }

  // 4. Fallback: Timezone heuristic
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Dhaka')) return findCountryByCode('BD') || DEFAULT_COUNTRY;
    if (tz.includes('London')) return findCountryByCode('GB') || DEFAULT_COUNTRY;
    if (tz.includes('Paris')) return findCountryByCode('FR') || DEFAULT_COUNTRY;
    if (tz.includes('Berlin')) return findCountryByCode('DE') || DEFAULT_COUNTRY;
    if (tz.includes('Tokyo')) return findCountryByCode('JP') || DEFAULT_COUNTRY;
    if (tz.includes('Sydney') || tz.includes('Melbourne')) return findCountryByCode('AU') || DEFAULT_COUNTRY;
    if (tz.includes('Toronto') || tz.includes('Vancouver')) return findCountryByCode('CA') || DEFAULT_COUNTRY;
    if (tz.includes('Kolkata')) return findCountryByCode('IN') || DEFAULT_COUNTRY;
  } catch {
    // ignore
  }

  return DEFAULT_COUNTRY;
}
