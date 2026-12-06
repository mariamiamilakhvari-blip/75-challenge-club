'use client';
import { useCallback, useEffect, useState } from 'react';

import { InviteLink } from '@/features/team/types/team.types';
import { http } from '@/shared/lib/http';

// older iOS Safari has no async clipboard: copy through a hidden, selected textarea
function legacyCopy(text: string): boolean {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.className = 'fixed -left-full top-0 opacity-0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  return ok;
}

/** The user's personal invite link (loaded when the sheet opens) and a copy action. */
export const useInviteLink = (open: boolean) => {
  const [link, setLink] = useState<InviteLink | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      setLink(await http.get<InviteLink>('/invite'));
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && !link && !loading && !loadFailed) void load();
    if (!open) setCopied(false);
  }, [open, link, loading, loadFailed, load]);

  const copy = async () => {
    if (!link) return;
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
    } catch {
      const ok = legacyCopy(link.url);
      setCopied(ok);
      setCopyFailed(!ok);
    }
  };

  return { link, loading, loadFailed, copied, copyFailed, copy, retry: load };
};
