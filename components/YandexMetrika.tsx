"use client";

import { useEffect } from "react";

type YmFunction = ((...args: unknown[]) => void) & {
  a?: unknown[][];
  l?: number;
};

declare global {
  interface Window {
    ym?: YmFunction;
  }
}

const METRIKA_ID =
  process.env.NEXT_PUBLIC_YM_ID ?? process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID ?? "";

/**
 * Яндекс.Метрика с отложенной загрузкой: скрипт подключается после
 * первого взаимодействия или простоя браузера, а не блокирует рендер.
 */
export default function YandexMetrika() {
  useEffect(() => {
    if (!METRIKA_ID) return;

    let started = false;
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const idleWindow = window as Window &
      typeof globalThis & {
        requestIdleCallback?: (
          callback: IdleRequestCallback,
          options?: IdleRequestOptions,
        ) => number;
        cancelIdleCallback?: (handle: number) => void;
      };

    const interactionEvents = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

    const clearScheduled = () => {
      interactionEvents.forEach((event) =>
        window.removeEventListener(event, load),
      );
      window.removeEventListener("load", schedule);
      if (idleHandle !== null) {
        idleWindow.cancelIdleCallback?.(idleHandle);
        idleHandle = null;
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
        timeoutHandle = null;
      }
    };

    const load = () => {
      if (started) return;
      started = true;
      clearScheduled();

      if (!window.ym) {
        const queue: unknown[][] = [];
        const ym = ((...args: unknown[]) => {
          ym.a?.push(args);
        }) as YmFunction;
        ym.a = queue;
        ym.l = Date.now();
        window.ym = ym;
      }

      if (!document.getElementById("yandex-metrika")) {
        const script = document.createElement("script");
        script.id = "yandex-metrika";
        script.async = true;
        script.src = "https://mc.yandex.ru/metrika/tag.js";
        document.head.appendChild(script);
      }

      window.ym?.(METRIKA_ID, "init", {
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: true,
        ecommerce: "dataLayer",
      });
    };

    const schedule = () => {
      interactionEvents.forEach((event) =>
        window.addEventListener(event, load, { once: true, passive: true }),
      );

      if (typeof idleWindow.requestIdleCallback === "function") {
        idleHandle = idleWindow.requestIdleCallback(load, { timeout: 3500 });
      } else {
        timeoutHandle = window.setTimeout(load, 2200);
      }
    };

    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
    }

    return () => {
      clearScheduled();
    };
  }, []);

  if (!METRIKA_ID) return null;

  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://mc.yandex.ru/watch/${METRIKA_ID}`}
        alt=""
        width={1}
        height={1}
        style={{ position: "absolute", left: "-9999px" }}
      />
    </noscript>
  );
}
