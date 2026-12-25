"use client";

import { useEffect, useState } from "react";

export function MobileApplyBar() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const apply = document.getElementById("apply");
    const heroActions = document.getElementById("hero-actions");
    const site = document.querySelector(".site");
    if (!apply || !heroActions) return;

    let heroVisible = true;
    let applyVisible = false;

    const sync = () => {
      const nextHidden = heroVisible || applyVisible;
      setHidden(nextHidden);
      site?.classList.toggle("apply-in-view", applyVisible);
    };

    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        heroVisible = Boolean(entry?.isIntersecting);
        sync();
      },
      { threshold: 0.2 },
    );
    const applyObserver = new IntersectionObserver(
      ([entry]) => {
        applyVisible = Boolean(entry?.isIntersecting);
        sync();
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 0.12 },
    );

    heroObserver.observe(heroActions);
    applyObserver.observe(apply);
    sync();

    return () => {
      heroObserver.disconnect();
      applyObserver.disconnect();
    };
  }, []);

  return (
    <a className={`mobile-cta${hidden ? " is-hidden" : ""}`} href="#apply">
      Apply in 60 seconds
    </a>
  );
}
