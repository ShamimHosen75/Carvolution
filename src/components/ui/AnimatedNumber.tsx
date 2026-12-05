"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

export default function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cur = useRef(value);
  useEffect(() => {
    const o = { v: cur.current };
    const t = gsap.to(o, {
      v: value,
      duration: 0.9,
      ease: "expo.out",
      onUpdate: () => {
        cur.current = o.v;
        if (ref.current) ref.current.textContent = format(o.v);
      },
    });
    return () => {
      t.kill();
    };
  }, [value, format]);
  return <span ref={ref} className="tnum">{format(value)}</span>;
}
