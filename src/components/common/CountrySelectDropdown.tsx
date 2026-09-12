'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, X, Check, Globe } from 'lucide-react';
import {
  Country,
  COUNTRIES,
  findCountryByName,
  findCountryByCode,
  getFlagUrl,
} from '@/lib/data/countries';

interface CountrySelectDropdownProps {
  value?: string; // Country name or code
  onChange: (country: Country) => void;
  onDropdownToggle?: (isOpen: boolean) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  compact?: boolean;
  heightClassName?: string; // Custom height class, default 'h-12'
  align?: 'left' | 'right';
  direction?: 'up' | 'down' | 'auto';
  error?: string | null;
  id?: string;
}

export const CountrySelectDropdown: React.FC<CountrySelectDropdownProps> = ({
  value,
  onChange,
  onDropdownToggle,
  placeholder = 'Select country',
  className = '',
  disabled = false,
  compact = false,
  heightClassName = 'h-12',
  align = 'right',
  direction = 'down',
  error,
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [flagError, setFlagError] = useState<Record<string, boolean>>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-detect whether dropdown should open upwards or downwards based on viewport space
  useEffect(() => {
    if (isOpen) {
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
  }, [isOpen, direction]);

  // Notify parent of dropdown toggle state
  useEffect(() => {
    onDropdownToggle?.(isOpen);
  }, [isOpen, onDropdownToggle]);

  // Determine current selected country object
  const selectedCountry = useMemo(() => {
    if (!value) return undefined;
    return findCountryByName(value) || findCountryByCode(value);
  }, [value]);

  // Filter countries according to search query
  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return COUNTRIES;
    const query = searchQuery.trim().toLowerCase();
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.code.toLowerCase().includes(query) ||
        c.dialCode.includes(query),
    );
  }, [searchQuery]);

  // Focus search input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (country: Country) => {
    onChange(country);
    setIsOpen(false);
  };

  const handleFlagError = (code: string) => {
    setFlagError((prev) => ({ ...prev, [code]: true }));
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${isOpen ? 'z-[100]' : 'z-10'} ${className}`}
    >
      {/* ── Trigger Button ── */}
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between gap-2.5 text-left text-sm font-medium transition-all duration-200 outline-none cursor-pointer select-none rounded-xl ${
          compact ? 'px-3 text-xs' : 'px-3.5'
        } ${heightClassName} ${
          disabled
            ? 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed opacity-75'
            : isOpen
            ? 'bg-white dark:bg-slate-950 border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
            : 'bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        } ${error ? '!border-rose-500/80 !ring-rose-500/10' : ''}`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {selectedCountry ? (
            <>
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
              <span className="truncate font-medium text-slate-900 dark:text-white">
                {selectedCountry.name}
              </span>
            </>
          ) : (
            <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
              <Globe size={compact ? 14 : 16} className="flex-shrink-0" />
              <span className="truncate">{placeholder}</span>
            </div>
          )}
        </div>

        <ChevronDown
          size={compact ? 13 : 15}
          className={`text-slate-400 dark:text-slate-500 flex-shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-500' : ''
          }`}
        />
      </button>

      {/* ── Dropdown Panel ── */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute z-[100] w-72 max-w-[calc(100vw-32px)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.25)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.7)] ring-1 ring-black/5 dark:ring-white/10 p-2 space-y-2 animate-fadeIn ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${openUpwards ? 'bottom-full mb-2 shadow-[0_-15px_40px_rgba(0,0,0,0.2)]' : 'top-full mt-1.5'}`}
        >
          {/* Search Input Box */}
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
              placeholder="Search country name or code..."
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
              filteredCountries.map((country) => {
                const isSelected =
                  selectedCountry?.code === country.code ||
                  selectedCountry?.name === country.name;

                return (
                  <button
                    key={country.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(country)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {!flagError[country.code] ? (
                        <img
                          src={getFlagUrl(country.code)}
                          alt={country.name}
                          onError={() => handleFlagError(country.code)}
                          className="w-5 h-3.5 object-cover rounded shadow-xs flex-shrink-0"
                        />
                      ) : (
                        <span className="text-base leading-none flex-shrink-0">
                          {country.flag}
                        </span>
                      )}
                      <span className="truncate">{country.name}</span>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono font-semibold">
                        {country.dialCode}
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

      {error && (
        <p className="mt-1 text-[11px] text-rose-500 font-medium">{error}</p>
      )}
    </div>
  );
};

export default CountrySelectDropdown;
