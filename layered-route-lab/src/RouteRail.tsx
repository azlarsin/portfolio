"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ModalRecord } from "./core/Modal";
import {
  flattenDemoRouteTree,
  type ResolvedRoute,
  resolveRoute,
} from "./router/routes";

type RouteLinkStyle = CSSProperties & {
  "--route-indent": string;
};

export interface TemporaryPresenterLayer {
  uid: string;
  label: string;
}

interface RouteRailProps {
  routeStack: ResolvedRoute[];
  temporaryPresenters: TemporaryPresenterLayer[];
  modals: readonly ModalRecord[];
  onSelectModal: (id: number) => void;
  updatesPaused: boolean;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onNavigateRoute: (path: string) => void;
  onCloseUntilUid: (uid: string) => void;
}

const routeNodes = flattenDemoRouteTree();

function numberLabel(value: number) {
  return String(value).padStart(2, "0");
}

export default function RouteRail({
  routeStack,
  temporaryPresenters,
  modals,
  onSelectModal,
  updatesPaused,
  collapsed,
  onToggleCollapsed,
  onNavigateRoute,
  onCloseUntilUid,
}: RouteRailProps) {
  const currentRoute = routeStack[routeStack.length - 1];
  const mountedPaths = new Set(routeStack.map((route) => route.path));
  const routeListRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const stackButtonRef = useRef<HTMLButtonElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const [menuOpenForPath, setMenuOpenForPath] = useState<string | null>(null);
  const routeMenuOpen = menuOpenForPath === currentRoute.path;
  const toggleMenu = () =>
    setMenuOpenForPath(routeMenuOpen ? null : currentRoute.path);
  const layers = [
    ...routeStack.map((route) => ({
      uid: route.path,
      title: route.title,
      detail: route.path,
    })),
    ...temporaryPresenters.map((presenter) => ({
      uid: presenter.uid,
      title: presenter.label,
      detail: "临时页面",
    })),
    ...modals.map((modal, index) => ({
      uid: modal.id,
      title: `modal-${index + 1}`,
      detail: modal.full ? "全屏弹窗" : "弹窗",
    })),
  ];
  const count = numberLabel(layers.length);

  useEffect(() => {
    if (updatesPaused) return;
    const list = stackRef.current?.offsetHeight ? stackRef.current : routeListRef.current;
    list
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [currentRoute.path, updatesPaused, collapsed, routeMenuOpen, count]);

  useEffect(() => {
    if (!routeMenuOpen) return;
    const mobile = window.matchMedia("(max-width: 720px)");
    const close = () => setMenuOpenForPath(null);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Escape dismisses the menu before the workbench's Back shortcut.
      event.preventDefault();
      event.stopPropagation();
      close();
      (mobile.matches ? mobileButtonRef : stackButtonRef).current?.focus();
    };
    const closeOutside = (event: Event) => {
      if (mobile.matches || !(event.target instanceof Node)) return;
      if (
        !stackRef.current?.contains(event.target) &&
        !stackButtonRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    window.addEventListener("keydown", closeOnEscape, true);
    window.addEventListener("blur", close);
    document.addEventListener("pointerdown", closeOutside, true);
    document.addEventListener("focusin", closeOutside);
    mobile.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", closeOnEscape, true);
      window.removeEventListener("blur", close);
      document.removeEventListener("pointerdown", closeOutside, true);
      document.removeEventListener("focusin", closeOutside);
      mobile.removeEventListener("change", close);
    };
  }, [routeMenuOpen]);

  return (
    <aside
      className={`route-rail ${routeMenuOpen ? "is-menu-open" : ""} ${
        collapsed ? "is-collapsed" : ""
      }`}
      aria-label="Layered Route Lab navigation"
      aria-busy={updatesPaused}
    >
      <header className="route-rail-brand">
        <span className="route-rail-mark" aria-hidden="true">LR</span>
        <div>
          <strong>Layered Route Lab</strong>
          <span>Route and Presenter stack</span>
        </div>
        <button
          type="button"
          className="route-rail-collapse-toggle"
          aria-label={collapsed ? "展开 Routes" : "折叠 Routes"}
          aria-expanded={!collapsed}
          aria-controls="route-rail-routes"
          onClick={() => {
            setMenuOpenForPath(null);
            onToggleCollapsed();
          }}
        >
          <span aria-hidden="true">{collapsed ? "›" : "‹"}</span>
          <strong>{collapsed ? "Open" : "Fold"}</strong>
        </button>
      </header>

      <button
        type="button"
        ref={stackButtonRef}
        className="route-rail-collapsed-status"
        aria-expanded={routeMenuOpen}
        aria-controls={routeMenuOpen ? "route-stack-popover" : undefined}
        onClick={toggleMenu}
      >
        <span>页面栈</span>
        <strong>{count}</strong>
      </button>
      {collapsed && routeMenuOpen && (
        <div
          id="route-stack-popover"
          ref={stackRef}
          className="route-stack-popover"
          role="group"
          aria-label="当前页面栈"
        >
          <span className="route-rail-section-label">当前页面栈</span>
          {layers.map(({ uid, title, detail }, index) => {
            const active = index === layers.length - 1;
            return (
              <button
                key={uid}
                type="button"
                className={`lab-route-link mounted${active ? " active" : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  setMenuOpenForPath(null);
                  stackButtonRef.current?.focus({ preventScroll: true });
                  if (typeof uid === "number") onSelectModal(uid);
                  else onCloseUntilUid(uid);
                }}
              >
                <span>{numberLabel(index + 1)}</span>
                <span>
                  <strong>{title}</strong>
                  <code>{detail}</code>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <section className="route-rail-current" aria-label="Current surface stack">
        <span className="route-rail-section-label">Current stack</span>
        <div className="route-composition">
          <button
            type="button"
            className="route-composition-path"
            onClick={() => onCloseUntilUid(currentRoute.path)}
          >
            <span>route</span>
            <code>{currentRoute.path}</code>
          </button>
          {temporaryPresenters.length ? (
            <>
              <span className="route-composition-plus" aria-hidden="true">+</span>
              <div className="route-presenter-array" aria-label="Temporary presenters">
                <span aria-hidden="true">[</span>
                {temporaryPresenters.map((presenter) => (
                  <button
                    type="button"
                    key={presenter.uid}
                    onClick={() => onCloseUntilUid(presenter.uid)}
                  >
                    {presenter.label}
                  </button>
                ))}
                <span aria-hidden="true">]</span>
              </div>
            </>
          ) : null}
        </div>
      </section>

      <button
        type="button"
        className="route-rail-menu-toggle"
        ref={mobileButtonRef}
        aria-expanded={routeMenuOpen}
        aria-controls="route-rail-routes"
        onClick={toggleMenu}
      >
        <span>页面栈</span>
        <strong>{count}</strong>
        <i aria-hidden="true" />
      </button>

      <button
        type="button"
        className="route-rail-menu-scrim"
        aria-label="关闭页面栈"
        tabIndex={routeMenuOpen ? 0 : -1}
        onClick={() => setMenuOpenForPath(null)}
      />

      <nav id="route-rail-routes" aria-label="Demo routes">
        <span className="route-rail-section-label">Routes</span>
        <div className="lab-route-list" ref={routeListRef}>
          {routeNodes.map((node, index) => {
            const route = resolveRoute(node.path)!;
            const isActive = currentRoute.path === route.path;
            const isMounted = mountedPaths.has(route.path);
            const style: RouteLinkStyle = {
              "--route-indent": `${node.depth * 10}px`,
            };

            return (
              <button
                type="button"
                className={`lab-route-link ${isActive ? "active" : ""} ${
                  isMounted ? "mounted" : ""
                }`}
                key={route.path}
                style={style}
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setMenuOpenForPath(null);
                  if (isMounted) onCloseUntilUid(route.path);
                  else onNavigateRoute(route.path);
                }}
              >
                <span>{numberLabel(index + 1)}</span>
                <span>
                  <strong>{route.title}</strong>
                  <code>{route.path}</code>
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <footer className="route-rail-stats">
        <span>Backend</span>
        <strong>None</strong>
        <span>Active surfaces</span>
        <strong>{count}</strong>
      </footer>
    </aside>
  );
}
