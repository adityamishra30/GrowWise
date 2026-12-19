import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { encodeCompareState } from "../../lib/shareLink";
import type { CompareShareState } from "../../lib/shareLink";

export function useShareLink(state: CompareShareState, onNotify: (msg: string) => void) {
  const [, setSearchParams] = useSearchParams();

  useEffect(() => {
    setSearchParams(encodeCompareState(state), { replace: true });
  }, [state, setSearchParams]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      onNotify("Link with your exact inputs copied to clipboard");
    } catch {
      onNotify("Could not copy automatically. Copy the address bar instead.");
    }
  };

  return { handleShare };
}
