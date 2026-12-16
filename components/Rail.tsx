"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Rail({ ar }: { ar: boolean }) {
  function move(dir: number) {
    const rail = document.getElementById("programme-rail");
    if (!rail) return;
    rail.scrollBy({
      left: dir * (ar ? -1 : 1) * rail.clientWidth * 0.72,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }
  return (
    <>
      <button
        aria-label={ar ? "البرامج السابقة" : "Previous programmes"}
        onClick={() => move(-1)}
      >
        <ChevronLeft size={18} />
      </button>
      <button
        aria-label={ar ? "البرامج التالية" : "Next programmes"}
        onClick={() => move(1)}
      >
        <ChevronRight size={18} />
      </button>
    </>
  );
}
