"use client";
import { useLayoutEffect } from "react";

export default function EmptyHomeFlag() {
  useLayoutEffect(() => {
    document.documentElement.dataset.emptyHome = "";
    return () => void delete document.documentElement.dataset.emptyHome;
  }, []);

  return null;
}
