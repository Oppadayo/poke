"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest, getErrorMessage, toQuery } from "@/shared/api/api-client";
import { FormDialog } from "@/shared/components/common/dialogs";
import { InlineError } from "@/shared/components/common/error-state";
import { Field } from "@/shared/components/common/field";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/form-controls";
import { messages } from "@/shared/i18n";
import {
  searchGroups,
  type SearchGroup,
  type SearchResults,
} from "../application/search";

const text = messages.search;
const MIN_LENGTH = 2;
const SEARCH_DELAY = 250;

function useDebounced(value: string) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [value]);
  return debounced;
}

interface ResultGroupProps {
  group: SearchGroup;
  results: SearchResults;
  onSelect: () => void;
}

function ResultGroup({ group, results, onSelect }: ResultGroupProps) {
  return (
    <section aria-labelledby={`search-${group}`}>
      <h3 id={`search-${group}`} className="mb-1 text-xs text-muted-foreground">
        {text.groups[group]}
      </h3>
      <ul>
        {results[group].map(({ id, title, detail, href }) => (
          <li key={id} className="border-t">
            <Link
              href={href}
              onClick={onSelect}
              className="block py-2.5 wrap-anywhere -outline-offset-2 hover:bg-muted"
            >
              <span className="font-medium">{title}</span>
              {detail && (
                <span className="mt-0.5 line-clamp-2 text-muted-foreground">
                  {detail}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SearchPanel({ onSelect }: { onSelect: () => void }) {
  const [value, setValue] = useState("");
  const q = useDebounced(value.trim());
  const { data, error, refetch } = useQuery({
    queryKey: ["search", q],
    queryFn: () => apiRequest<SearchResults>(`/api/search?${toQuery({ q })}`),
    enabled: q.length >= MIN_LENGTH,
    placeholderData: keepPreviousData,
    // Any module may have changed since the last time.
    staleTime: 0,
  });

  const canSearch = q.length >= MIN_LENGTH;
  const groups = searchGroups.filter((group) => data?.[group].length);
  const total = groups.reduce((sum, group) => sum + data![group].length, 0);
  const status = !canSearch
    ? text.hint
    : !data
      ? text.loading
      : total === 0
        ? text.empty(q)
        : text.total(total);

  return (
    <div className="space-y-6">
      <Field label={text.label}>
        {(control) => (
          <Input
            {...control}
            type="search"
            maxLength={100}
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        )}
      </Field>
      {canSearch && error ? (
        <InlineError
          message={getErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      ) : (
        <p role="status" className="text-muted-foreground">
          {status}
        </p>
      )}
      {canSearch &&
        data &&
        !error &&
        groups.map((group) => (
          <ResultGroup
            key={group}
            group={group}
            results={data}
            onSelect={onSelect}
          />
        ))}
    </div>
  );
}

/** Searches every module, from any page. */
export function SearchDialog() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    function openWithKeyboard(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k") return;
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      setIsOpen(true);
    }
    window.addEventListener("keydown", openWithKeyboard);
    return () => window.removeEventListener("keydown", openWithKeyboard);
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        className="h-10 md:h-9"
        aria-keyshortcuts="Control+K"
        onClick={() => setIsOpen(true)}
      >
        <Search aria-hidden />
        <span className="sr-only sm:not-sr-only">{text.open}</span>
        <kbd
          aria-hidden
          className="hidden font-sans text-xs text-muted-foreground md:inline"
        >
          Ctrl K
        </kbd>
      </Button>
      <FormDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={text.title}
        // Anchored to the top, so results do not move the field.
        className="top-4 translate-y-0 md:top-24 md:max-h-[calc(100dvh-8rem)]"
      >
        <SearchPanel onSelect={() => setIsOpen(false)} />
      </FormDialog>
    </>
  );
}
