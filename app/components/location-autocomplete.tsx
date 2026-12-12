"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { siteConfig } from "@/src/config/site-config";

const POPULAR_LOCATIONS = siteConfig.booking.locations;
const PHOTON_ENDPOINT = "https://photon.komoot.io/api/";
const MIN_QUERY_LENGTH = 3;
const MAX_SUGGESTIONS = 8;

interface LocationAutocompleteProps {
  id: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

interface Suggestion {
  label: string;
  remote: boolean;
}

interface PhotonProperties {
  name?: string;
  street?: string;
  housenumber?: string;
  locality?: string;
  district?: string;
  city?: string;
  state?: string;
}

interface PhotonResponse {
  features?: Array<{ properties?: PhotonProperties }>;
}

export function LocationAutocomplete({
  id,
  name,
  value,
  defaultValue,
  onChange,
  placeholder,
  required
}: LocationAutocompleteProps) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [remoteSuggestions, setRemoteSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const cacheRef = useRef<Map<string, string[]>>(new Map());
  const text = value !== undefined ? value : internalValue;
  const listboxId = `${id}-suggestions`;

  useEffect(() => {
    const query = text.trim();
    if (query.length < MIN_QUERY_LENGTH) {
      setRemoteSuggestions([]);
      return;
    }

    const cacheKey = query.toLowerCase();
    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setRemoteSuggestions(cached);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          q: query,
          limit: "6",
          lang: "en",
          lat: "18.5204",
          lon: "73.8567"
        });
        const response = await fetch(`${PHOTON_ENDPOINT}?${params.toString()}`, {
          signal: controller.signal
        });
        if (!response.ok) throw new Error("Location search failed.");
        const data = (await response.json()) as PhotonResponse;
        const labels = (data.features ?? [])
          .map((feature) => formatPhotonLabel(feature.properties ?? {}))
          .filter((label): label is string => Boolean(label));
        cacheRef.current.set(cacheKey, labels);
        setRemoteSuggestions(labels);
      } catch {
        setRemoteSuggestions([]);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  const suggestions = useMemo<Suggestion[]>(() => {
    const query = text.trim().toLowerCase();
    const merged: Suggestion[] = [];
    const seen = new Set<string>();

    for (const location of POPULAR_LOCATIONS) {
      if (query && !location.toLowerCase().includes(query)) continue;
      const key = location.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({ label: location, remote: false });
      if (merged.length >= MAX_SUGGESTIONS) return merged;
    }

    for (const label of remoteSuggestions) {
      const key = label.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({ label, remote: true });
      if (merged.length >= MAX_SUGGESTIONS) break;
    }

    return merged;
  }, [text, remoteSuggestions]);

  function updateText(nextValue: string) {
    if (value === undefined) setInternalValue(nextValue);
    onChange?.(nextValue);
  }

  function selectSuggestion(label: string) {
    updateText(label);
    setOpen(false);
    setHighlighted(-1);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setOpen(true);
      setHighlighted((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setHighlighted((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1
      );
    } else if (event.key === "Enter" && open && highlighted >= 0 && suggestions[highlighted]) {
      event.preventDefault();
      selectSuggestion(suggestions[highlighted].label);
    } else if (event.key === "Escape") {
      setOpen(false);
      setHighlighted(-1);
    }
  }

  const showDropdown = open && suggestions.length > 0;
  const hasRemote = suggestions.some((suggestion) => suggestion.remote);

  return (
    <div className="location-autocomplete">
      <input
        ref={inputRef}
        id={id}
        name={name}
        value={text}
        onChange={(event) => {
          updateText(event.target.value);
          setHighlighted(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setHighlighted(-1);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listboxId}
        aria-activedescendant={
          showDropdown && highlighted >= 0 ? `${id}-option-${highlighted}` : undefined
        }
      />
      {showDropdown && (
        <ul id={listboxId} role="listbox" className="location-suggestions">
          {suggestions.map((suggestion, index) => (
            <li
              key={`${suggestion.label}-${index}`}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === highlighted}
              className={
                index === highlighted
                  ? "location-suggestion active"
                  : "location-suggestion"
              }
              onMouseDown={(event) => {
                event.preventDefault();
                selectSuggestion(suggestion.label);
              }}
              onMouseEnter={() => setHighlighted(index)}
            >
              <span aria-hidden="true">⌖</span> {suggestion.label}
            </li>
          ))}
          {hasRemote && (
            <li className="location-suggestion-attribution" aria-hidden="true">
              © OpenStreetMap contributors
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function formatPhotonLabel(properties: PhotonProperties): string | null {
  const streetLine = [properties.housenumber, properties.street]
    .filter(Boolean)
    .join(" ")
    .trim();
  const candidates = [
    streetLine || undefined,
    properties.name,
    properties.locality,
    properties.district,
    properties.city,
    properties.state
  ];

  const parts: string[] = [];
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const part = candidate?.trim();
    if (!part) continue;
    const key = part.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(part);
    if (parts.length >= 4) break;
  }

  return parts.length > 0 ? parts.join(", ") : null;
}
