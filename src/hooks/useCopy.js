import { useState } from "react";

export default function useCopy() {
  const [copiedKey, setCopiedKey] = useState("");

  const copy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(""), 1500);
    } catch {
      setCopiedKey("");
    }
  };

  return { copiedKey, copy };
}
