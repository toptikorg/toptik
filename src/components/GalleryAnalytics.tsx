"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// One web stream across the gallery and Shopify preserves the journey's session.
// Keep the previous stream's historical data; do not dual-send current events.
const ID = "G-PEB07Y1DRC";
const KEY = "toptik-analytics-consent-v1";
type Choice = "granted" | "denied";
type AnalyticsWindow = Window & {
  "ga-disable-G-PEB07Y1DRC"?: boolean;
  toptikGalleryAnalyticsConfigured?: boolean;
  ttEarlyPicks?: WeakSet<Event>;
  ttFinishEarlyPicks?: () => void;
  ttRestorePick?: (a: HTMLAnchorElement) => void;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

function permitted(path: string) {
  return window.location.hostname === "landing.toptik.co.il" &&
    !/^\/(admin|login|setup|reset|dashboard|settings|auth|api)(\/|$)/.test(path);
}

function setConsent(choice: Choice) {
  const w = window as AnalyticsWindow;
  // Consent Mode keeps measurement cookieless until the visitor opts in.
  w["ga-disable-G-PEB07Y1DRC"] = false;
  if (!w.gtag) {
    w.dataLayer = w.dataLayer || [];
    // Google tag's documented queue uses Arguments objects.
    // eslint-disable-next-line prefer-rest-params
    w.gtag = function () { w.dataLayer!.push(arguments); };
    w.gtag("consent", "default", {
      analytics_storage: "denied", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied",
      wait_for_update: 500,
    });
    w.gtag("js", new Date());
  }
  w.gtag("consent", "update", {
    analytics_storage: choice,
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  if (!w.toptikGalleryAnalyticsConfigured) {
    w.gtag("config", ID, {
      send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false,
      // Share the first-party GA client cookie with the Shopify store. This
      // keeps one visitor identity while moving between the gallery and shop.
      cookie_domain: "toptik.co.il",
    });
    // The existence of gtag only proves the queue exists. Its response to
    // get proves the configured stream has begun consuming that queue.
    if (w.ttFinishEarlyPicks) w.gtag("get", ID, "client_id", w.ttFinishEarlyPicks);
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    script.id = "toptik-gallery-google-tag";
    document.head.appendChild(script);
    w.toptikGalleryAnalyticsConfigured = true;
  }
}

function startMeasurement(path: string, choice: Choice) {
  const w = window as AnalyticsWindow;
  setConsent(choice);
  // Deliberately omit query strings, hashes and titles that might contain input.
  w.gtag!("event", "page_view", {
    send_to: ID,
    page_location: `https://landing.toptik.co.il${path}`,
    page_title: document.title || "גלריית TopTik",
    page_referrer: document.referrer ? new URL(document.referrer).origin : "",
  });
}

// Shopify's existing page_view records the destination query. Only pass a
// public section and article slug, never the visitor's URL or campaign data.
function markStoreArrival(link: HTMLAnchorElement, path: string, destination: URL) {
  if (!/^\/(?:(?:products|collections|blogs|pages)\/[^/].*)?$/.test(destination.pathname)) return;

  const source = /^\/(carousel|journal)\/?$/.exec(path)?.[1];
  const article = /^\/journal\/([a-z0-9][a-z0-9-]{0,98})\/?$/.exec(path)?.[1];
  if (!source && !article) return;
  const original = link.getAttribute("href");
  if (!original) return;
  // Keep unrelated query bytes (including variant, UTM and encoded values)
  // and the fragment intact. A second activation must not stack markers.
  const parts = destination.search.slice(1).split("&").filter(part => {
    const key = new URLSearchParams(part).keys().next().value;
    return part && key !== "tt_from" && key !== "tt_article";
  });
  // Never attribute clicks from a preview or localhost to public traffic.
  const prefix = window.location.hostname === "landing.toptik.co.il" ? "" : "preview_";
  parts.push("tt_from=" + prefix + (source || "journal"));
  if (article) parts.push("tt_article=" + article);
  destination.search = parts.join("&");
  // A mirrored mobile CTA may briefly carry a different activation's flag.
  if (/^#tt-pick-v1(?:#|$)/.test(destination.hash)) {
    destination.hash = destination.hash.slice("#tt-pick-v1".length);
  }
  const marked = destination.href;
  if (marked === original) return;
  // Let the browser handle keyboard, touch, new tabs and Back. Keep canonical
  // links in rendered HTML and don't overwrite React updates after the click.
  link.setAttribute("href", marked);
  window.setTimeout(() => {
    if (link.getAttribute("href") === marked) link.setAttribute("href", original);
  }, 0);
}

function trackStoreSelection(link: HTMLAnchorElement, path: string) {
  const w = window as AnalyticsWindow;
  if (!w.gtag) return;
  const url = new URL(link.href, window.location.href);
  if (url.hostname !== "www.toptik.co.il" || !url.pathname.startsWith("/products/")) return;
  const itemName = link.dataset.productName
    || link.getAttribute("aria-label")?.replace(/^להמשך רכישה בחנות TopTik:\s*/, "")
    || link.textContent?.trim()
    || "מוצר בחנות TopTik";
  const videoId = link.dataset.videoId;
  const listId = path.replace(/^\//, "").slice(0, 90) || "home";
  w.gtag("event", "select_item", {
    send_to: ID,
    item_list_id: listId,
    item_list_name: path.startsWith("/journal") ? "TopTik Journal" : "TopTik Gallery",
    link_url: `https://www.toptik.co.il${url.pathname}`,
    source_path: path,
    ...(/^[a-z0-9-]{1,80}$/.test(videoId || "") ? { video_id: videoId } : {}),
    transport_type: "beacon",
    items: [{ item_id: url.pathname.split("/").filter(Boolean).at(-1), item_name: itemName, item_list_id: listId }],
  });
}

function observeNavigation(path: string, measure: boolean) {
  const onStoreClick = (event: MouseEvent) => {
    // An early product activation belongs to the destination, even if the
    // tag finishes loading just before the original document is discarded.
    if ((window as AnalyticsWindow).ttEarlyPicks?.has(event)) return;
    if (event.defaultPrevented || event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.hasAttribute("download")) return;
    (window as AnalyticsWindow).ttRestorePick?.(link);
    let destination: URL;
    try { destination = new URL(link.href); } catch { return; }
    if (destination.origin === "https://www.toptik.co.il" && !destination.username && !destination.password) {
      markStoreArrival(link, path, destination);
      if (measure) trackStoreSelection(link, path);
    } else if (measure && destination.origin === window.location.origin && /^\/journal\/[a-z0-9-]+$/.test(destination.pathname)) {
      (window as AnalyticsWindow).gtag?.("event", "select_content", {
        send_to: ID,
        content_type: path === "/carousel" ? "gallery_guide" : "journal_guide",
        content_id: destination.pathname.slice(9), source_path: path,
      });
    }
  };
  document.addEventListener("click", onStoreClick, true);
  document.addEventListener("auxclick", onStoreClick, true);
  return () => {
    document.removeEventListener("click", onStoreClick, true);
    document.removeEventListener("auxclick", onStoreClick, true);
  };
}

export function GalleryAnalytics() {
  const path = usePathname();
  const [visible, setVisible] = useState(false);
  const [publicPage, setPublicPage] = useState(false);
  useEffect(() => {
    // Exercise the same native navigation in Preview without loading GA there.
    if (!permitted(path)) {
      if (/^\/(carousel|journal)(\/|$)/.test(path)) return observeNavigation(path, false);
      return;
    }
    // Hydrate browser-only consent once without changing the static server output.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPublicPage(true);
    let choice: string | null = null;
    try { choice = localStorage.getItem(KEY); } catch { /* Optional storage. */ }
    setVisible(!choice);
    startMeasurement(path, choice === "granted" ? "granted" : "denied");
    return observeNavigation(path, true);
  }, [path]);

  function choose(choice: Choice) {
    try { localStorage.setItem(KEY, choice); } catch { /* Choice still applies now. */ }
    setConsent(choice);
    if (choice === "denied") {
      for (const part of document.cookie.split(";")) {
        const name = part.trim().split("=")[0];
        if (name === "_ga" || name.startsWith("_ga_")) {
          for (const domain of ["", "; domain=landing.toptik.co.il", "; domain=toptik.co.il", "; domain=.toptik.co.il"]) {
            document.cookie = `${name}=; Max-Age=0; path=/${domain}; SameSite=Lax; Secure`;
          }
        }
      }
    }
    setVisible(false);
  }

  if (!publicPage || !permitted(path)) return null;
  return <>
    <div style={{ textAlign: "center", background: "#151515", padding: "8px" }}>
      <button type="button" onClick={() => setVisible(true)} style={{ color: "#fff", textDecoration: "underline", minHeight: 44, padding: "8px 16px", cursor: "pointer" }}>העדפות מדידה</button>
    </div>
    {visible && <section className="gallery-measurement-prompt" aria-label="העדפות מדידה" style={{ position: "fixed", bottom: 16, insetInline: 16, margin: "0 auto", maxWidth: 580, zIndex: 10000, background: "#fff", color: "#171717", padding: 18, borderRadius: 12, boxShadow: "0 4px 24px #0005", fontSize: 16, lineHeight: 1.6 }}>
      <p>אפשר לעזור לנו לשפר את הגלריה באמצעות Google Analytics. אפשר לבחור מדידה עם עוגיות או מדידה בסיסית ללא עוגיות, ולשנות את הבחירה בכל עת בתחתית העמוד.</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
        <button type="button" onClick={() => choose("granted")} style={{ border: "1px solid #333", borderRadius: 6, padding: "10px 18px", minHeight: 44, cursor: "pointer" }}>אישור מדידה</button>
        <button type="button" onClick={() => choose("denied")} style={{ border: "1px solid #333", borderRadius: 6, padding: "10px 18px", minHeight: 44, cursor: "pointer" }}>ללא עוגיות מדידה</button>
      </div>
    </section>}
  </>;
}
