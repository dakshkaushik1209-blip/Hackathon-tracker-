"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CategorySection } from "@/components/CategorySection";
import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import { HackathonModal } from "@/components/HackathonModal";
import { Header } from "@/components/Header";
import { StatsRow } from "@/components/StatsRow";
import { ToastRegion, type ToastItem } from "@/components/Toast";
import { TopDeadlineBanner } from "@/components/TopDeadlineBanner";
import { UrgentStrip } from "@/components/UrgentStrip";
import { CATEGORIES, isCommittedCategory } from "@/lib/categories";
import {
  getNearestDeadlineDays,
  getNextDeadlineBannerText,
  getUrgentItems,
  parseDateOnly,
} from "@/lib/deadlines";
import {
  add,
  createId,
  getAll,
  remove,
  replaceAll,
  update,
} from "@/lib/storage";
import type {
  FilterCategory,
  Hackathon,
  HackathonCategory,
  HackathonDraft,
  SortOption,
} from "@/types/hackathon";

export function DashboardView() {
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [activeFilter, setActiveFilter] = useState<FilterCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("deadline");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState<Hackathon | null>(
    null
  );
  const [defaultModalCategory, setDefaultModalCategory] =
    useState<HackathonCategory>("team");

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, onUndo?: () => void) => {
      const id = createId();
      setToasts((prev) => [...prev.slice(-2), { id, message, onUndo }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 4500);
      toastTimers.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    let active = true;
    getAll().then((items) => {
      if (!active) return;
      setHackathons(items);
      setLoaded(true);
    });
    const timers = toastTimers.current;
    return () => {
      active = false;
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const openAddModal = useCallback((category: HackathonCategory = "team") => {
    setEditingHackathon(null);
    setDefaultModalCategory(category);
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((hackathon: Hackathon) => {
    setEditingHackathon(hackathon);
    setModalOpen(true);
  }, []);

  const handleSaveHackathon = useCallback(
    async (draft: HackathonDraft, editingId?: string) => {
      if (editingId) {
        const updatedItem = await update(editingId, draft);
        if (updatedItem) {
          setHackathons((prev) =>
            prev.map((h) => (h.id === editingId ? updatedItem : h))
          );
          pushToast(`Saved changes to ${updatedItem.name}`);
        }
      } else {
        const created = await add(draft);
        setHackathons((prev) => [created, ...prev]);
        pushToast(`Added ${created.name}`);
      }
    },
    [pushToast]
  );

  const handleToggleRegistered = useCallback(
    async (id: string) => {
      const target = hackathons.find((h) => h.id === id);
      if (!target) return;
      const nextRegistered = !target.registered;
      setHackathons((prev) =>
        prev.map((h) =>
          h.id === id ? { ...h, registered: nextRegistered } : h
        )
      );
      await update(id, { registered: nextRegistered });
      pushToast(
        nextRegistered
          ? `Marked ${target.name} as registered`
          : `Marked ${target.name} as not registered`
      );
    },
    [hackathons, pushToast]
  );

  const handleChangeCategory = useCallback(
    async (id: string, category: HackathonCategory) => {
      const target = hackathons.find((h) => h.id === id);
      const nextRegistered = isCommittedCategory(category);
      setHackathons((prev) =>
        prev.map((h) =>
          h.id === id ? { ...h, category, registered: nextRegistered } : h
        )
      );
      await update(id, { category, registered: nextRegistered });
      if (target) {
        const label =
          CATEGORIES.find((c) => c.key === category)?.label ?? category;
        pushToast(`Moved ${target.name} to ${label}`);
      }
    },
    [hackathons, pushToast]
  );

  const handleAddMember = useCallback(
    async (id: string, rawName: string) => {
      const cleaned = rawName.trim();
      if (!cleaned) return;
      const target = hackathons.find((h) => h.id === id);
      if (!target) return;
      const exists = target.members.some(
        (m) => m.name.toLowerCase() === cleaned.toLowerCase()
      );
      if (exists) return;
      const nextMembers = [
        ...target.members,
        { id: createId(), name: cleaned },
      ];
      setHackathons((prev) =>
        prev.map((h) => (h.id === id ? { ...h, members: nextMembers } : h))
      );
      await update(id, { members: nextMembers });
    },
    [hackathons]
  );

  const handleRemoveMember = useCallback(
    async (id: string, memberId: string) => {
      const target = hackathons.find((h) => h.id === id);
      if (!target) return;
      const nextMembers = target.members.filter((m) => m.id !== memberId);
      setHackathons((prev) =>
        prev.map((h) => (h.id === id ? { ...h, members: nextMembers } : h))
      );
      await update(id, { members: nextMembers });
    },
    [hackathons]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      const index = hackathons.findIndex((h) => h.id === id);
      const removedItem = index >= 0 ? hackathons[index] : null;
      setHackathons((prev) => prev.filter((h) => h.id !== id));
      await remove(id);

      if (removedItem) {
        pushToast(`Removed ${removedItem.name}`, () => {
          setHackathons((current) => {
            if (current.some((h) => h.id === removedItem.id)) return current;
            const restored = [...current];
            restored.splice(
              Math.min(index, restored.length),
              0,
              removedItem
            );
            void replaceAll(restored);
            return restored;
          });
        });
      }
    },
    [hackathons, pushToast]
  );

  const urgentItems = useMemo(() => getUrgentItems(hackathons), [hackathons]);

  const bannerText = useMemo(
    () => getNextDeadlineBannerText(hackathons),
    [hackathons]
  );

  const counts = useMemo<Record<FilterCategory, number>>(() => {
    const base: Record<FilterCategory, number> = {
      all: hackathons.length,
      team: 0,
      thinking: 0,
    };
    for (const h of hackathons) {
      base[h.category] += 1;
    }
    return base;
  }, [hackathons]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = hackathons.filter((h) => {
      const matchesCategory =
        activeFilter === "all" || h.category === activeFilter;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.notes.toLowerCase().includes(q) ||
        h.prizePool.toLowerCase().includes(q) ||
        h.url.toLowerCase().includes(q) ||
        h.members.some((m) => m.name.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "recent") {
        return b.createdAt - a.createdAt;
      }
      if (sortBy === "event") {
        const timeA =
          parseDateOnly(a.eventStart)?.getTime() ?? Number.POSITIVE_INFINITY;
        const timeB =
          parseDateOnly(b.eventStart)?.getTime() ?? Number.POSITIVE_INFINITY;
        if (timeA !== timeB) return timeA - timeB;
        return b.createdAt - a.createdAt;
      }
      const nearestA = getNearestDeadlineDays(a);
      const nearestB = getNearestDeadlineDays(b);
      if (nearestA !== nearestB) return nearestA - nearestB;
      return b.createdAt - a.createdAt;
    });
  }, [hackathons, activeFilter, searchQuery, sortBy]);

  const visibleCategories = useMemo(
    () =>
      activeFilter === "all"
        ? CATEGORIES
        : CATEGORIES.filter((c) => c.key === activeFilter),
    [activeFilter]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <TopDeadlineBanner
        text={bannerText}
        hasUpcoming={urgentItems.length > 0}
      />
      <Header onAddClick={() => openAddModal("team")} />

      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24 sm:pb-12 flex flex-col gap-8">
        {!loaded ? (
          <div className="flex flex-col gap-8" aria-label="Loading dashboard">
            <div className="h-24 rounded-lg bg-surface border border-border animate-pulse" />
            <div className="h-32 rounded-lg bg-surface border border-border animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="h-64 rounded-lg bg-surface border border-border animate-pulse" />
              <div className="h-64 rounded-lg bg-surface border border-border animate-pulse" />
            </div>
          </div>
        ) : (
          <>
            <StatsRow hackathons={hackathons} />

            <UrgentStrip items={urgentItems} />

            <FilterBar
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              counts={counts}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />

            {hackathons.length === 0 ? (
              <EmptyState onAddClick={() => openAddModal("team")} />
            ) : (
              <div className="flex flex-col gap-8">
                {visibleCategories.map((cat) => (
                  <CategorySection
                    key={cat.key}
                    category={cat}
                    items={filteredAndSorted.filter((h) => h.category === cat.key)}
                    allHackathons={hackathons}
                    isFilteredEmpty={searchQuery.trim().length > 0}
                    onAddInCategory={openAddModal}
                    onToggleRegistered={handleToggleRegistered}
                    onChangeCategory={handleChangeCategory}
                    onAddMember={handleAddMember}
                    onRemoveMember={handleRemoveMember}
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <HackathonModal
        isOpen={modalOpen}
        editingHackathon={editingHackathon}
        defaultCategory={defaultModalCategory}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveHackathon}
      />

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
