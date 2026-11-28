"use client";

import { useState, useCallback, useRef } from "react";
import { Search, MapPin, Loader2, X } from "lucide-react";

interface LocationResult {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

interface LocationSearchProps {
  onSelect: (location: LocationResult) => void;
}

export default function LocationSearch({ onSelect }: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<LocationResult | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const searchLocation = useCallback(async (q: string) => {
    if (q.trim().length < 3) return;

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const response = await fetch(
        `/api/geocoding?q=${encodeURIComponent(q.trim())}`,
        { cache: "no-store" }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Gagal mencari lokasi.");
      }

      setResults(data as LocationResult[]);
      if (data.length === 0) {
        setError("Lokasi tidak ditemukan. Coba kata kunci lain.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, []);

  function handleInputChange(value: string) {
    setQuery(value);
    setSelected(null);
    setError("");

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length >= 3) {
      debounceRef.current = setTimeout(() => {
        searchLocation(value);
      }, 500);
    } else {
      setResults([]);
    }
  }

  function handleSelect(location: LocationResult) {
    setSelected(location);
    setQuery(location.name);
    setResults([]);
    onSelect(location);
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    setSelected(null);
    setError("");
  }

  return (
    <div className="w-full space-y-2">
      {/* Search input */}
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
          {loading ? (
            <Loader2 size={16} className="animate-spin text-blue-400" />
          ) : (
            <Search size={16} />
          )}
        </div>

        <input
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              searchLocation(query);
            }
            if (e.key === "Escape") {
              setResults([]);
            }
          }}
          placeholder="Cari kota, kecamatan, atau alamat..."
          className="w-full rounded-xl border border-white/10 bg-slate-800 pl-10 pr-9 py-3 text-sm text-white placeholder-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
          autoComplete="off"
        />

        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            type="button"
            aria-label="Hapus pencarian"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="text-xs text-slate-500 px-1">{error}</p>
      )}

      {/* Results dropdown */}
      {results.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-slate-800 shadow-xl divide-y divide-white/5 overflow-hidden max-h-56 overflow-y-auto">
          {results.map((location) => (
            <button
              key={location.id}
              onClick={() => handleSelect(location)}
              className="flex w-full items-start gap-3 p-3.5 text-left hover:bg-white/5 transition-colors duration-150"
              type="button"
            >
              <MapPin
                className="mt-0.5 text-blue-400 shrink-0"
                size={16}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {location.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {location.address}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Selected indicator */}
      {selected && results.length === 0 && (
        <div className="flex items-center gap-2 rounded-lg bg-blue-500/8 px-3 py-2 text-xs text-blue-400">
          <MapPin size={12} />
          <span className="truncate">{selected.address}</span>
        </div>
      )}
    </div>
  );
}
