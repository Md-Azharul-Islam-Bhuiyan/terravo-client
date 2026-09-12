'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  Search,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  Country,
  COUNTRIES,
  DEFAULT_COUNTRY,
  findCountryByCode,
  getFlagUrl,
  validatePhoneNumberByCountry,
  parsePhoneWithCountry,
} from '@/lib/data/countries';

interface PhoneInputWithCountryProps {
  value: string; // The full phone number (e.g., "+880 1712-345678" or "+1 555-1234")
  onChange: (fullPhoneNumber: string, isValid: boolean) => void;
  defaultCountryCode?: string; // Optional default ISO code (e.g., "BD", "US")
  onCountryChange?: (country: Country) => void;
  onDropdownToggle?: (isOpen: boolean) => void;
  placeholder?: string;
  className?: string;
  heightClassName?: string; // Custom height class, default 'h-12'
  disabled?: boolean;
  compact?: boolean;
  direction?: 'up' | 'down' | 'auto';
  id?: string;
}

export const PhoneInputWithCountry: React.FC<PhoneInputWithCountryProps> = ({
  value = '',
  onChange,
  defaultCountryCode,
  onCountryChange,
  onDropdownToggle,
  placeholder,
  className = '',
  heightClassName = 'h-12',
  disabled = false,
  compact = false,
  direction = 'down',
  id,
}) => {
  // Determine initial country based on existing phone value or defaultCountryCode
  const [selectedCountry, setSelectedCountry] = useState<Country>(() => {
    if (value) {
      const parsed = parsePhoneWithCountry(value);
      if (parsed.country) return parsed.country;
    }
    if (defaultCountryCode) {
      const match = findCountryByCode(defaultCountryCode);
      if (match) return match;
    }
    return DEFAULT_COUNTRY;
  });

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [flagError, setFlagError] = useState<Record<string, boolean>>({});
  const [isFocused, setIsFocused] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  // Auto-detect whether dropdown should open upwards or downwards based on viewport space
  useEffect(() => {
    if (isDropdownOpen) {
      if (direction === 'up') {
        setOpenUpwards(true);
      } else if (direction === 'down') {
        setOpenUpwards(false);
      } else if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        setOpenUpwards(spaceBelow < 320 && spaceAbove > spaceBelow);
      }
    }
  }, [isDropdownOpen, direction]);

  // Notify parent of dropdown toggle state
  useEffect(() => {
    onDropdownToggle?.(isDropdownOpen);
  }, [isDropdownOpen, onDropdownToggle]);

  // Sync if defaultCountryCode changes externally (e.g. from IP detection)
  useEffect(() => {
    if (defaultCountryCode) {
      const match = findCountryByCode(defaultCountryCode);
      if (match && match.code !== selectedCountry.code) {
        const trimmed = value.trim();
        if (!trimmed || trimmed === selectedCountry.dialCode) {
          setSelectedCountry(match);
          onChange(`${match.dialCode} `, true);
        } else {
          const parsed = parsePhoneWithCountry(value);
          const national = parsed.nationalNumber;
          setSelectedCountry(match);
          const newFull = national ? `${match.dialCode} ${national}` : `${match.dialCode} `;
          const valRes = validatePhoneNumberByCountry(newFull, match.code);
          onChange(newFull, valRes.isValid);
        }
      }
    }
  }, [defaultCountryCode]);

  // Sync selected country if value changes from outside with a different dial code
  useEffect(() => {
    if (value && value.trim().startsWith('+')) {
      const parsed = parsePhoneWithCountry(value);
      if (parsed.country && parsed.country.code !== selectedCountry.code) {
        setSelectedCountry(parsed.country);
      }
    }
  }, [value]);

  // Filter countries for dropdown
  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return COUNTRIES;
    const q = searchQuery.trim().toLowerCase();
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.includes(q),
    );
  }, [searchQuery]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isDropdownOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isDropdownOpen]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  // Validate current value against selected country
  const validation = useMemo(() => {
    return validatePhoneNumberByCountry(value, selectedCountry.code);
  }, [value, selectedCountry.code]);

  // Handle Country Selection from Dropdown:
  const handleSelectCountry = (country: Country) => {
    setSelectedCountry(country);
    setIsDropdownOpen(false);

    let nationalNumber = '';
    if (value) {
      const parsed = parsePhoneWithCountry(value);
      nationalNumber = parsed.nationalNumber;
    }

    const newFullNumber = nationalNumber
      ? `${country.dialCode} ${nationalNumber}`
      : `${country.dialCode} `;

    const check = validatePhoneNumberByCountry(newFullNumber, country.code);
    onChange(newFullNumber, check.isValid);
    onCountryChange?.(country);

    setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 50);
  };

  // Handle direct input change
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputVal = e.target.value;

    if (!inputVal.startsWith('+') && inputVal.trim()) {
      inputVal = `${selectedCountry.dialCode} ${inputVal.trim()}`;
    }

    if (inputVal.startsWith('+')) {
      const parsed = parsePhoneWithCountry(inputVal);
      if (parsed.country && parsed.country.code !== selectedCountry.code) {
        setSelectedCountry(parsed.country);
        onCountryChange?.(parsed.country);
      }
    }

    const check = validatePhoneNumberByCountry(inputVal, selectedCountry.code);
    onChange(inputVal, check.isValid);
  };

  const handleFlagError = (code: string) => {
    setFlagError((prev) => ({ ...prev, [code]: true }));
  };

  const hasValue = Boolean(value && value.trim() && value.trim() !== selectedCountry.dialCode);
  const isValid = validation.isValid;
  const showValidationWarning = hasValue && !isValid;
  const showSuccess = hasValue && isValid;

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${isDropdownOpen ? 'z-[100]' : 'z-10'} ${className}`}
    >
      {/* ── Main Phone Input Bar ── */}
      <div
        className={`relative flex items-center rounded-xl border transition-all duration-200 ${heightClassName} ${
          disabled
            ? 'bg-slate-100 dark:bg-slate-800/50 cursor-not-allowed opacity-75'
            : isFocused
            ? 'bg-white dark:bg-slate-950 border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
            : showValidationWarning
            ? 'border-amber-500/80 bg-white dark:bg-slate-950'
            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        {/* ── Country Code Trigger Button with Flag ── */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setIsDropdownOpen((prev) => !prev)}
          className={`h-full flex items-center gap-1.5 border-r border-slate-200 dark:border-slate-800 hover:bg-slate-100/70 dark:hover:bg-slate-900 transition-colors rounded-l-xl select-none cursor-pointer flex-shrink-0 ${
            compact ? 'px-2.5 text-xs' : 'px-3 text-xs'
          }`}
          title={`${selectedCountry.name} (${selectedCountry.dialCode})`}
        >
          {!flagError[selectedCountry.code] ? (
            <img
              src={getFlagUrl(selectedCountry.code)}
              alt={selectedCountry.name}
              onError={() => handleFlagError(selectedCountry.code)}
              className="w-5 h-3.5 object-cover rounded shadow-xs flex-shrink-0"
            />
          ) : (
            <span className="text-base leading-none flex-shrink-0">
              {selectedCountry.flag}
            </span>
          )}

          <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono text-xs">
            {selectedCountry.dialCode}
          </span>

          <ChevronDown
            size={compact ? 12 : 14}
            className={`text-slate-400 transition-transform duration-200 ${
              isDropdownOpen ? 'rotate-180 text-blue-500' : ''
            }`}
          />
        </button>

        {/* ── Input Field ── */}
        <div className="relative flex-1 flex items-center h-full min-w-0">
          <input
            ref={phoneInputRef}
            id={id}
            type="tel"
            disabled={disabled}
            value={value}
            onChange={handlePhoneChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={
              placeholder ||
              `${selectedCountry.dialCode} ${selectedCountry.placeholder || '123 456 789'}`
            }
            className={`w-full h-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none font-medium ${
              compact ? 'px-2.5 text-xs' : 'px-3 text-sm'
            }`}
          />

          {/* Validation Indicator Badges */}
          {showSuccess && (
            <div
              className="pr-3 flex items-center text-emerald-500 flex-shrink-0"
              title="Valid phone number"
            >
              <CheckCircle2 size={compact ? 14 : 16} />
            </div>
          )}

          {showValidationWarning && (
            <div
              className="pr-3 flex items-center text-amber-500 flex-shrink-0"
              title={validation.error || 'Check phone format'}
            >
              <AlertCircle size={compact ? 14 : 16} />
            </div>
          )}
        </div>
      </div>

      {/* ── Searchable Country Dropdown ── */}
      {isDropdownOpen && (
        <div
          role="listbox"
          className={`absolute left-0 z-[100] w-72 max-w-[calc(100vw-32px)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.25)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.7)] ring-1 ring-black/5 dark:ring-white/10 p-2 space-y-2 animate-fadeIn ${
            openUpwards ? 'bottom-full mb-2 shadow-[0_-15px_40px_rgba(0,0,0,0.2)]' : 'top-full mt-1.5'
          }`}
        >
          {/* Search Box */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search country or code..."
              className="w-full pl-8 pr-8 py-2 text-xs font-medium rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 border border-transparent focus:border-blue-500/40 focus:bg-white dark:focus:bg-slate-900 outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* List of Countries */}
          <div className="overflow-y-auto max-h-[220px] space-y-0.5 pr-1 pb-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
            {filteredCountries.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                No matching country found
              </div>
            ) : (
              filteredCountries.map((c) => {
                const isSelected = selectedCountry.code === c.code;

                return (
                  <button
                    key={c.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCountry(c)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {!flagError[c.code] ? (
                        <img
                          src={getFlagUrl(c.code)}
                          alt={c.name}
                          onError={() => handleFlagError(c.code)}
                          className="w-5 h-3.5 object-cover rounded shadow-xs flex-shrink-0"
                        />
                      ) : (
                        <span className="text-base leading-none flex-shrink-0">
                          {c.flag}
                        </span>
                      )}
                      <span className="truncate">{c.name}</span>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                        {c.dialCode}
                      </span>
                      {isSelected && (
                        <Check
                          size={14}
                          className="text-blue-600 dark:text-blue-400 flex-shrink-0"
                        />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Inline Validation Warning Message */}
      {showValidationWarning && (
        <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
          <AlertCircle size={12} className="flex-shrink-0" />
          <span>{validation.error || `Please enter a valid phone number for ${selectedCountry.name}.`}</span>
        </p>
      )}
    </div>
  );
};

export default PhoneInputWithCountry;
