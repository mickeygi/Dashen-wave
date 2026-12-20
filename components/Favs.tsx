"use client";
import { useEffect, useState } from "react";
export function useFavs() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => { try { setIds(JSON.parse(localStorage.getItem("favs") || "[]")); } catch {} }, []);
  const toggle = (id: string) => setIds((p) => { const n = p.includes(id) ? p.filter((x) => x !== id) : [...p, id]; try { localStorage.setItem("favs", JSON.stringify(n)); } catch {} return n; });
  return { ids, toggle };
}
