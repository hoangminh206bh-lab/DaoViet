import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FeedbackPage } from "./components/FeedbackPage";
import { ExplorePage, defaultFilters, type DiscoveryFilters } from "./components/ExplorePage";
import { HomePage } from "./components/HomePage";
import { JournalPage } from "./components/JournalPage";
import { MapPage } from "./components/MapPage";
import { PlaceDetail } from "./components/PlaceDetail";
import { PlannerPage } from "./components/PlannerPage";
import { SavedPage } from "./components/SavedPage";
import { SelectionDock } from "./components/SelectionDock";
import { SiteFooter, SiteHeader } from "./components/SiteChrome";
import { SourcesPage } from "./components/SourcesPage";
import { placeById, regionById, type Locale } from "./lib/data";
import type { FeedbackDraft } from "./lib/feedback";
import type { JournalEntry } from "./lib/journal";
import { emptyPlan, importPlaces, type TripPlan } from "./lib/planner";
import { localeOptions, t } from "./lib/i18n";
import { useStoredState } from "./lib/storage";

type SavedTab = "favorites" | "selected";
type NavigationMode = "auto" | "detail" | "return" | "top";

function routeFromHash(): string {
  const value = window.location.hash.replace(/^#/, "");
  if (!value || value === "#") return "/";
  return value.startsWith("/") ? value : `/${value}`;
}

function scrollInstantly(top: number) {
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, top);
  window.requestAnimationFrame(() => { root.style.scrollBehavior = previousBehavior; });
}

function normalizePlan(plan: TripPlan | null | undefined): TripPlan {
  if (!plan || !Array.isArray(plan.days) || !plan.days.length) return emptyPlan;
  return {
    days: plan.days.map((day, index) => ({
      id: typeof day.id === "string" ? day.id : `day-${index + 1}`,
      date: typeof day.date === "string" ? day.date : "",
      note: typeof day.note === "string" ? day.note : "",
      stops: Array.isArray(day.stops) ? day.stops.filter((stop) => placeById.has(stop.placeId)).map((stop) => ({
        placeId: stop.placeId,
        note: typeof stop.note === "string" ? stop.note : "",
        estimate: typeof stop.estimate === "string" ? stop.estimate : "",
      })) : [],
    })),
  };
}

function App() {
  const [route, setRoute] = useState(() => routeFromHash());
  const [locale, setLocale] = useStoredState<Locale>("daoviet:locale:v1", "vi");
  const [favoriteIds, setFavoriteIds] = useStoredState<string[]>("daoviet:favorites:v1", []);
  const [selectedIds, setSelectedIds] = useStoredState<string[]>("daoviet:trip-selection:v1", []);
  const [storedPlan, setStoredPlan] = useStoredState<TripPlan>("daoviet:planner:v1", emptyPlan);
  const [journalEntries, setJournalEntries] = useStoredState<JournalEntry[]>("daoviet:journal:v1", []);
  const [feedbackDraft, setFeedbackDraft] = useStoredState<FeedbackDraft>("daoviet:feedback-draft:v1", { topic: "ux", message: "", updatedAt: "" });
  const [activeRegionId, setActiveRegionId] = useStoredState<string>("daoviet:journey-region:v1", "ha-giang");
  const [discoveryFilters, setDiscoveryFilters] = useState<DiscoveryFilters>(defaultFilters);
  const [savedTab, setSavedTab] = useState<SavedTab>("favorites");
  const [mapPlaceId, setMapPlaceId] = useState("deo-ma-pi-leng");
  const [activeDayId, setActiveDayId] = useState(() => storedPlan.days?.[0]?.id || "day-1");
  const [toast, setToast] = useState("");
  const routeRef = useRef(route);
  const renderedRouteRef = useRef(route);
  const navigationModeRef = useRef<NavigationMode>("auto");
  const returnLocationRef = useRef({ route: "/", scrollY: 0 });
  const canHistoryBackRef = useRef(false);
  const pendingAnchorRef = useRef("");
  const toastTimerRef = useRef<number | null>(null);

  const plan = useMemo(() => normalizePlan(storedPlan), [storedPlan]);
  const regionForJourney = regionById.has(activeRegionId) ? activeRegionId : "ha-giang";
  const detailMatch = route.match(/^\/dia-danh\/([^/]+)$/);
  const detailId = detailMatch ? decodeURIComponent(detailMatch[1]) : null;
  const isDetailRoute = route.startsWith("/dia-danh/");
  const isCollectionRoute = route === "/da-luu";
  const showSelectionDock = selectedIds.length > 0 && route !== "/lich-trinh" && !(isCollectionRoute && savedTab === "selected");

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const previous = renderedRouteRef.current;
    if (previous === route) return;
    renderedRouteRef.current = route;
    routeRef.current = route;
    const mode = navigationModeRef.current;

    if (isDetailRoute) {
      scrollInstantly(0);
    } else if ((mode === "return" || (mode === "auto" && previous.startsWith("/dia-danh/"))) && previous.startsWith("/dia-danh/")) {
      const returnLocation = returnLocationRef.current;
      window.requestAnimationFrame(() => scrollInstantly(returnLocation.scrollY));
      canHistoryBackRef.current = false;
    } else {
      scrollInstantly(0);
      if (previous.startsWith("/dia-danh/")) canHistoryBackRef.current = false;
    }

    navigationModeRef.current = "auto";
    if (route === "/" && pendingAnchorRef.current) {
      const anchor = pendingAnchorRef.current;
      pendingAnchorRef.current = "";
      window.requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [isDetailRoute, route]);

  useEffect(() => {
    const language = locale === "zh-Hans" ? "zh-Hans" : locale;
    document.documentElement.lang = language;
  }, [locale]);

  useEffect(() => {
    const updateTitle = () => {
      const place = detailId ? placeById.get(detailId) : undefined;
      document.title = place ? `${place.name} | Dạo Việt` : route === "/" ? "Dạo Việt — Đi chậm, nhìn kỹ" : `${t(locale, routeTitleKey(route))} | Dạo Việt`;
    };
    updateTitle();
  }, [detailId, locale, route]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0;
        document.documentElement.style.setProperty("--scroll-progress", `${progress * 100}%`);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.cancelAnimationFrame(frame);
    };
  }, [route]);

  useEffect(() => {
    if (!toast) return;
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 4200);
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, [toast]);

  function navigateTo(nextRoute: string, mode: NavigationMode = "top") {
    navigationModeRef.current = mode;
    if (routeRef.current === nextRoute) {
      if (mode === "top") scrollInstantly(0);
      navigationModeRef.current = "auto";
      return;
    }
    if (routeRef.current.startsWith("/dia-danh/") && nextRoute.startsWith("/dia-danh/")) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${nextRoute}`);
      setRoute(nextRoute);
      return;
    }
    window.location.hash = nextRoute;
  }

  function openPlace(placeId: string) {
    if (!placeById.has(placeId)) return;
    const current = routeRef.current;
    if (!current.startsWith("/dia-danh/")) {
      returnLocationRef.current = { route: current, scrollY: window.scrollY };
      canHistoryBackRef.current = true;
    }
    navigateTo(`/dia-danh/${encodeURIComponent(placeId)}`, "detail");
  }

  function backFromDetail() {
    if (canHistoryBackRef.current) {
      navigationModeRef.current = "return";
      window.history.back();
      return;
    }
    navigateTo(returnLocationRef.current.route, "return");
  }

  function goToJourney() {
    if (routeRef.current === "/") {
      document.getElementById("journey")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    pendingAnchorRef.current = "journey";
    navigateTo("/", "top");
  }

  function showToast(message: string) {
    setToast(message);
  }

  function toggleFavorite(placeId: string) {
    setFavoriteIds((current) => current.includes(placeId)
      ? current.filter((id) => id !== placeId)
      : [...current, placeId]);
  }

  function toggleSelected(placeId: string) {
    setSelectedIds((current) => current.includes(placeId)
      ? current.filter((id) => id !== placeId)
      : [...current, placeId]);
  }

  function importSelectedPlaces() {
    if (!selectedIds.length) return;
    const result = importPlaces(plan, selectedIds);
    setStoredPlan(result.plan);
    setSelectedIds([]);
    setActiveDayId(result.plan.days[0]?.id || "day-1");
    showToast(t(locale, "saved.imported", { added: result.added, existing: result.existing }));
  }

  function openDiscovery(query = "") {
    setDiscoveryFilters({ ...defaultFilters, query, limit: 18 });
    navigateTo("/kham-pha");
  }

  function openMapForPlace(placeId: string) {
    setMapPlaceId(placeId);
    navigateTo("/ban-do");
  }

  const setDiscoveryPatch = useCallback((patch: Partial<DiscoveryFilters>) => {
    setDiscoveryFilters((current) => ({ ...current, ...patch }));
  }, []);

  let page;
  if (route === "/") {
    page = (
      <HomePage
        locale={locale}
        activeRegionId={regionForJourney}
        onRegionChange={setActiveRegionId}
        favoriteIds={favoriteIds}
        selectedIds={selectedIds}
        onFavorite={toggleFavorite}
        onSelect={toggleSelected}
        onOpenPlace={openPlace}
        onDiscover={openDiscovery}
        onPlanner={() => navigateTo("/lich-trinh")}
      />
    );
  } else if (route === "/kham-pha") {
    page = (
      <ExplorePage
        filters={discoveryFilters}
        setFilters={setDiscoveryPatch}
        locale={locale}
        favoriteIds={favoriteIds}
        selectedIds={selectedIds}
        onFavorite={toggleFavorite}
        onSelect={toggleSelected}
        onOpenPlace={openPlace}
      />
    );
  } else if (route === "/ban-do") {
    page = <MapPage locale={locale} selectedPlaceId={mapPlaceId} onSelectPlace={setMapPlaceId} onOpenPlace={openPlace} />;
  } else if (route === "/lich-trinh") {
    page = (
      <PlannerPage
        locale={locale}
        plan={plan}
        setPlan={setStoredPlan}
        selectedIds={selectedIds}
        activeDayId={activeDayId}
        setActiveDayId={setActiveDayId}
        onImport={importSelectedPlaces}
        onOpenPlace={openPlace}
      />
    );
  } else if (route === "/da-luu") {
    page = (
      <SavedPage
        locale={locale}
        tab={savedTab}
        onTabChange={setSavedTab}
        favoriteIds={favoriteIds}
        selectedIds={selectedIds}
        onFavorite={toggleFavorite}
        onSelect={toggleSelected}
        onOpenPlace={openPlace}
        onImport={importSelectedPlaces}
      />
    );
  } else if (route === "/nhat-ky") {
    page = <JournalPage locale={locale} entries={journalEntries} setEntries={setJournalEntries} onOpenPlace={openPlace} />;
  } else if (route === "/nguon") {
    page = <SourcesPage locale={locale} />;
  } else if (route === "/gop-y") {
    page = <FeedbackPage locale={locale} draft={feedbackDraft} setDraft={setFeedbackDraft} />;
  } else if (detailId) {
    const place = placeById.get(detailId);
    page = (
      <PlaceDetail
        placeId={detailId}
        locale={locale}
        favorite={Boolean(place && favoriteIds.includes(place.id))}
        selected={Boolean(place && selectedIds.includes(place.id))}
        onBack={backFromDetail}
        onFavorite={toggleFavorite}
        onSelect={toggleSelected}
        onMap={openMapForPlace}
      />
    );
  } else {
    page = (
      <main id="main-content" className="page-wrap not-found-page page-transition">
        <p className="eyebrow">Dạo Việt</p>
        <h1 className="display-heading">{t(locale, "detail.notFound")}</h1>
        <button className="button button--dark" onClick={() => navigateTo("/")}>{t(locale, "common.back")}</button>
      </main>
    );
  }

  const savedSelectedView = () => {
    setSavedTab("selected");
    navigateTo("/da-luu");
  };

  return (
    <div className="app-shell">
      <div className="scroll-progress" aria-hidden="true" />
      <SiteHeader
        locale={localeOptions.some((option) => option.value === locale) ? locale : "vi"}
        route={route}
        onNavigate={navigateTo}
        onJourney={goToJourney}
        onLocaleChange={setLocale}
      />
      {page}
      <SiteFooter locale={locale} onNavigate={navigateTo} />
      {showSelectionDock ? <SelectionDock locale={locale} count={selectedIds.length} onView={savedSelectedView} onImport={importSelectedPlaces} /> : null}
      {toast ? <div className="toast" role="status" aria-live="polite">{toast}</div> : null}
    </div>
  );
}

function routeTitleKey(route: string): string {
  if (route === "/kham-pha") return "nav.discover";
  if (route === "/ban-do") return "nav.map";
  if (route === "/lich-trinh") return "nav.planner";
  if (route === "/da-luu") return "nav.saved";
  if (route === "/nhat-ky") return "nav.journal";
  if (route === "/nguon") return "nav.sources";
  if (route === "/gop-y") return "nav.feedback";
  return "nav.discover";
}

export default App;