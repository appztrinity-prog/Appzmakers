/**
 * Common countries for public forms (phone dial code + default currency).
 * Sorted with Sri Lanka first, then alphabetical.
 */
export const COUNTRY_PHONE_OPTIONS = [
  { code: 'LK', name: 'Sri Lanka', dialCode: '+94', currency: 'LKR' },
  { code: 'IN', name: 'India', dialCode: '+91', currency: 'INR' },
  { code: 'US', name: 'United States', dialCode: '+1', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', currency: 'GBP' },
  { code: 'AU', name: 'Australia', dialCode: '+61', currency: 'AUD' },
  { code: 'CA', name: 'Canada', dialCode: '+1', currency: 'CAD' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971', currency: 'AED' },
  { code: 'SG', name: 'Singapore', dialCode: '+65', currency: 'SGD' },
  { code: 'MY', name: 'Malaysia', dialCode: '+60', currency: 'MYR' },
  { code: 'DE', name: 'Germany', dialCode: '+49', currency: 'EUR' },
  { code: 'FR', name: 'France', dialCode: '+33', currency: 'EUR' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31', currency: 'EUR' },
  { code: 'SE', name: 'Sweden', dialCode: '+46', currency: 'SEK' },
  { code: 'NO', name: 'Norway', dialCode: '+47', currency: 'NOK' },
  { code: 'CH', name: 'Switzerland', dialCode: '+41', currency: 'CHF' },
  { code: 'JP', name: 'Japan', dialCode: '+81', currency: 'JPY' },
  { code: 'CN', name: 'China', dialCode: '+86', currency: 'CNY' },
  { code: 'KR', name: 'South Korea', dialCode: '+82', currency: 'KRW' },
  { code: 'NZ', name: 'New Zealand', dialCode: '+64', currency: 'NZD' },
  { code: 'ZA', name: 'South Africa', dialCode: '+27', currency: 'ZAR' },
  { code: 'NG', name: 'Nigeria', dialCode: '+234', currency: 'NGN' },
  { code: 'KE', name: 'Kenya', dialCode: '+254', currency: 'KES' },
  { code: 'QA', name: 'Qatar', dialCode: '+974', currency: 'QAR' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966', currency: 'SAR' },
  { code: 'BH', name: 'Bahrain', dialCode: '+973', currency: 'BHD' },
  { code: 'PK', name: 'Pakistan', dialCode: '+92', currency: 'PKR' },
  { code: 'BD', name: 'Bangladesh', dialCode: '+880', currency: 'BDT' },
  { code: 'NP', name: 'Nepal', dialCode: '+977', currency: 'NPR' },
  { code: 'TH', name: 'Thailand', dialCode: '+66', currency: 'THB' },
  { code: 'VN', name: 'Vietnam', dialCode: '+84', currency: 'VND' },
  { code: 'PH', name: 'Philippines', dialCode: '+63', currency: 'PHP' },
  { code: 'ID', name: 'Indonesia', dialCode: '+62', currency: 'IDR' },
  { code: 'BR', name: 'Brazil', dialCode: '+55', currency: 'BRL' },
  { code: 'MX', name: 'Mexico', dialCode: '+52', currency: 'MXN' },
  { code: 'IE', name: 'Ireland', dialCode: '+353', currency: 'EUR' },
  { code: 'IT', name: 'Italy', dialCode: '+39', currency: 'EUR' },
  { code: 'ES', name: 'Spain', dialCode: '+34', currency: 'EUR' },
  { code: 'PL', name: 'Poland', dialCode: '+48', currency: 'PLN' },
  { code: 'RU', name: 'Russia', dialCode: '+7', currency: 'RUB' },
  { code: 'OTHER', name: 'Other country', dialCode: '', currency: 'USD' },
];

export const CURRENCY_OPTIONS = [
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs', flag: 'LK', label: 'LKR — Sri Lankan Rupee' },
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: 'US', label: 'USD — US Dollar' },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: 'EU', label: 'EUR — Euro' },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: 'GB', label: 'GBP — British Pound' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: 'AU', label: 'AUD — Australian Dollar' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: 'CA', label: 'CAD — Canadian Dollar' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: 'IN', label: 'INR — Indian Rupee' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', flag: 'AE', label: 'AED — UAE Dirham' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: 'SG', label: 'SGD — Singapore Dollar' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', flag: 'MY', label: 'MYR — Malaysian Ringgit' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: 'JP', label: 'JPY — Japanese Yen' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: 'CN', label: 'CNY — Chinese Yuan' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flag: 'CH', label: 'CHF — Swiss Franc' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', flag: 'NZ', label: 'NZD — New Zealand Dollar' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', flag: 'ZA', label: 'ZAR — South African Rand' },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'QR', flag: 'QA', label: 'QAR — Qatari Riyal' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', flag: 'SA', label: 'SAR — Saudi Riyal' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', flag: 'PK', label: 'PKR — Pakistani Rupee' },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', flag: 'BD', label: 'BDT — Bangladeshi Taka' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', flag: 'TH', label: 'THB — Thai Baht' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', flag: 'PH', label: 'PHP — Philippine Peso' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', flag: 'ID', label: 'IDR — Indonesian Rupiah' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', flag: 'BR', label: 'BRL — Brazilian Real' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'Mex$', flag: 'MX', label: 'MXN — Mexican Peso' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', flag: 'NG', label: 'NGN — Nigerian Naira' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', flag: 'KE', label: 'KES — Kenyan Shilling' },
  { code: 'NPR', name: 'Nepalese Rupee', symbol: '₨', flag: 'NP', label: 'NPR — Nepalese Rupee' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', flag: 'SE', label: 'SEK — Swedish Krona' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', flag: 'NO', label: 'NOK — Norwegian Krone' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', flag: 'PL', label: 'PLN — Polish Zloty' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', flag: 'RU', label: 'RUB — Russian Ruble' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', flag: 'KR', label: 'KRW — South Korean Won' },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: 'BD', flag: 'BH', label: 'BHD — Bahraini Dinar' },
];

export function findCountryByCode(code) {
  return COUNTRY_PHONE_OPTIONS.find((c) => c.code === code) || COUNTRY_PHONE_OPTIONS[0];
}

export function getFlagEmoji(countryCode) {
  if (!countryCode || countryCode === 'OTHER' || countryCode.length !== 2) return '🌐';
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export function findCountryByName(name) {
  if (!name) return null;
  const lower = name.toLowerCase().trim();
  return COUNTRY_PHONE_OPTIONS.find((c) => c.name.toLowerCase() === lower) || null;
}
