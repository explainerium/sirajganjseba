"use client";

import { useRouter } from "next/navigation";
import {
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Loader2, Search as SearchIcon } from "lucide-react";
import { AutocompleteDropdown } from "@/components/search/AutocompleteDropdown";
import { SEARCH_TYPES, TypeSelector } from "@/components/search/TypeSelector";
import type { SearchType, Suggestion } from "@/app/api/autocomplete/route";

const TYPE_STORAGE_KEY = "seba-search-type";
const LISTBOX_ID = "seba-search-listbox";

type SearchBarProps = {
  initialQuery?: string;
  initialType?: SearchType;
  autoFocus?: boolean;
};

function isValidType(v: string | null): v is SearchType {
  return SEARCH_TYPES.some((t) => t.value === v);
}

export function SearchBar({
  initialQuery = "",
  initialType,
  autoFocus = false,
}: SearchBarProps) {
  const router = useRouter();
  const [type, setType] = useState<SearchType>(initialType ?? "all");
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Restore last-used type from localStorage (only if no explicit initialType)
  useEffect(() => {
    if (initialType !== undefined) return;
    try {
      const saved = localStorage.getItem(TYPE_STORAGE_KEY);
      if (isValidType(saved)) setType(saved);
    } catch {
      /* private mode / SSR — ignore */
    }
  }, [initialType]);

  // Persist type
  useEffect(() => {
    try {
      localStorage.setItem(TYPE_STORAGE_KEY, type);
    } catch {
      /* ignore */
    }
  }, [type]);

  // Debounced autocomplete fetch
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setActiveIndex(-1);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/autocomplete?q=${encodeURIComponent(query.trim())}&type=${type}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`autocomplete ${res.status}`);
        const data = (await res.json()) as Suggestion[];
        setSuggestions(data);
        setActiveIndex(-1);
        setOpen(true);
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          console.error("[SearchBar] autocomplete error:", e);
        }
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => {
      controller.abort();
      clearTimeout(t);
    };
  }, [query, type]);

  // Outside-click close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function submit() {
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      router.push(suggestions[activeIndex].href);
      setOpen(false);
      return;
    }
    const q = query.trim();
    if (!q) return;
    router.push(
      `/search?q=${encodeURIComponent(q)}${type !== "all" ? `&type=${type}` : ""}`,
    );
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (suggestions.length > 0) {
        setOpen(true);
        setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  const currentType =
    SEARCH_TYPES.find((t) => t.value === type) ?? SEARCH_TYPES[0];
  const showDropdown = isOpen && query.trim().length >= 2;

  return (
    <div ref={containerRef} className="relative w-full max-w-[720px] mx-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="relative flex items-center bg-white border border-border rounded-2xl md:rounded-full shadow-md hover:shadow-lg focus-within:shadow-xl focus-within:border-primary transition-all duration-200 h-14 md:h-16"
      >
        <TypeSelector
          type={type}
          onChange={(t) => {
            setType(t);
            setActiveIndex(-1);
            inputRef.current?.focus();
          }}
        />

        <div className="flex-1 relative min-w-0 h-full">
          <label htmlFor="seba-search-input" className="sr-only">
            খুঁজুন
          </label>
          <input
            id="seba-search-input"
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={LISTBOX_ID}
            aria-autocomplete="list"
            aria-activedescendant={
              activeIndex >= 0 ? `seba-suggestion-${activeIndex}` : undefined
            }
            autoComplete="off"
            autoFocus={autoFocus}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (query.trim().length >= 2) setOpen(true);
            }}
            onKeyDown={onKeyDown}
            placeholder={currentType.placeholder}
            className="w-full h-full bg-transparent px-4 md:px-6 text-base md:text-lg focus:outline-none placeholder:text-ink-subtle"
          />
          {loading ? (
            <Loader2
              className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle animate-spin"
              aria-hidden="true"
            />
          ) : null}
        </div>

        <button
          type="submit"
          aria-label="খুঁজুন"
          className="shrink-0 mr-2 w-10 h-10 md:w-12 md:h-12 inline-flex items-center justify-center bg-primary text-white rounded-full shadow-sm hover:bg-primary-light hover:scale-105 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <SearchIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>

      {showDropdown ? (
        <AutocompleteDropdown
          suggestions={suggestions}
          activeIndex={activeIndex}
          loading={loading}
          type={type}
          query={query.trim()}
          listboxId={LISTBOX_ID}
          onSelect={() => setOpen(false)}
          onHover={setActiveIndex}
        />
      ) : null}
    </div>
  );
}
