"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Rail() {
  function move(dir: number) {
    const rail = document.getElementById("programme-rail");
    if (!rail) return;
    rail.scrollBy({
      left:
        dir *
        (getComputedStyle(rail).direction === "rtl" ? -1 : 1) *
        rail.clientWidth *
        0.72,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }
  return (
    <>
      <button aria-label={"Previous programmes"} onClick={() => move(-1)}>
        <ChevronLeft size={18} />
      </button>
      <button aria-label={"Next programmes"} onClick={() => move(1)}>
        <ChevronRight size={18} />
      </button>
    </>
  );
}
