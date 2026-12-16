"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CategorySection } from "@/components/CategorySection";
import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import { HackathonModal } from "@/components/HackathonModal";
import { Header } from "@/components/Header";
import { StatsRow } from "@/components/StatsRow";
import { TopDeadlineBanner } from "@/components/TopDeadlineBanner";
import { UrgentStrip } from "@/components/UrgentStrip";
import { CATEGORIES, isCommittedCategory } from "@/lib/categories";
import {
  getNearestDeadlineDays,
  getNextDeadlineBannerText,
  getUrgentItems,
  parseDateOnly,
} from "@/lib/deadlines";
import { buildSampleHackathons } from "@/lib/sampleData";
import { add, createId, getAll, remove, replaceAll, update } from "@/lib/storage";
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

  useEffect(() => {
    let active = true;
    getAll().then((items) => {
      if (!active) return;
      setHackathons(items);
      setLoaded(true);
    });
    return () => {
      active = false;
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
        }
      } else {
        const created = await add(draft);
        setHackathons((prev) => [created, ...prev]);
      }
    },
    []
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
    },
    [hackathons]
  );

  const handleChangeCategory = useCallback(
    async (id: string, category: HackathonCategory) => {
      const nextRegistered = isCommittedCategory(category);
      setHackathons((prev) =>
        prev.map((h) =>
          h.id === id ? { ...h, category, registered: nextRegistered } : h
        )
      );
      await update(id, { category, registered: nextRegistered });
    },
    []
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

  const handleDelete = useCallback(async (id: string) => {
    setHackathons((prev) => prev.filter((h) => h.id !== id));
    await remove(id);
  }, []);

  const handleLoadSampleData = useCallback(async () => {
    const samples = buildSampleHackathons();
    await replaceAll(samples);
    setHackathons(samples);
  }, []);

  const bannerText = useMemo(
    () => getNextDeadlineBannerText(hackathons),
    [hackathons]
  );

  const urgentItems = useMemo(() => getUrgentItems(hackathons), [hackathons]);

  const counts = useMemo<Record<FilterCategory, number>>(() => {
    const base: Record<FilterCategory, number> = {
      all: hackathons.length,
      team: 0,
      duo: 0,
      solo: 0,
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
      <TopDeadlineBanner text={bannerText} />
      <Header onAddClick={() => openAddModal("team")} />

      <main className="w-full max-w-7xl mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl pb-24 sm:pb-gutter-xl flex flex-col gap-section">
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

        {!loaded ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="h-64 rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant animate-pulse"
              />
            ))}
          </div>
        ) : hackathons.length === 0 ? (
          <EmptyState
            onAddClick={() => openAddModal("team")}
            onLoadSampleData={handleLoadSampleData}
          />
        ) : (
          <div className="flex flex-col gap-section">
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
      </main>

      <HackathonModal
        isOpen={modalOpen}
        editingHackathon={editingHackathon}
        defaultCategory={defaultModalCategory}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveHackathon}
      />
    </div>
  );
}
