"use client";

import { useEffect } from "react";

export function useBeforeUnload(hasFiles: boolean) {
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasFiles) {
        e.preventDefault();
        e.returnValue = "You have generated files. Are you sure you want to leave?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasFiles]);
}