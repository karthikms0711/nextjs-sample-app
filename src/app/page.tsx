"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { properties } from "../app/data/properties";
const initialProperties: Property[] = properties;


const MapView = dynamic(() => import("../app/components/MapView"), { ssr: false });

type Property = {
  id: number | string;
  title: string;
  type: string;
  price: number;
  lat: number;
  lng: number;
  image: string;
  description?: string;
};


export default function HomePage() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(150000);
  const [sortBy, setSortBy] = useState<"recommended" | "priceAsc" | "priceDesc">(
    "recommended"
  );
  const [selected, setSelected] = useState<Property | null>(null);
  const [visibleList, setVisibleList] = useState<Property[]>(initialProperties);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const types = useMemo(() => {
    const set = new Set(initialProperties.map((p) => p.type));
    return ["All", ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = initialProperties.filter((p) => {
      if (typeFilter !== "All" && p.type !== typeFilter) return false;
      if (p.price > maxPrice) return false;
      if (q && !(`${p.title} ${p.description ?? ""}`.toLowerCase().includes(q)))
        return false;
      return true;
    });

    if (sortBy === "priceAsc") list = list.sort((a, b) => a.price - b.price);
    else if (sortBy === "priceDesc") list = list.sort((a, b) => b.price - a.price);

    return list;
  }, [query, typeFilter, maxPrice, sortBy]);

  function handleSelect(p: Property) {
    setSelected(p);
    try {
      const raw = sessionStorage.getItem("lastViewedProperties");
      const arr: (number | string)[] = raw ? JSON.parse(raw) : [];
      const unique = [p.id, ...arr.filter((x) => x !== p.id)].slice(0, 10);
      sessionStorage.setItem("lastViewedProperties", JSON.stringify(unique));
    } catch {}
  }

  return (
    <div className="pf-root">
      <aside className={`pf-sidebar ${sidebarOpen ? "open" : "closed"}`} aria-hidden={!sidebarOpen}>
        <div className="pf-sidebar-top">
          <div className="brand">
            <div className="logo">🏡</div>
            <div>
              <div className="title">Property Finder</div>
              <div className="subtitle">Built for Exelon Circuits</div>
            </div>
          </div>

          <button
            className="collapse-btn"
            onClick={() => setSidebarOpen((s) => !s)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Open sidebar"}
            title={sidebarOpen ? "Collapse" : "Open"}
          >
            {sidebarOpen ? "«" : "»"}
          </button>
        </div>

        <div className="pf-controls">
          <label className="search">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title or description..."
              aria-label="Search properties"
            />
            {query && <button className="clear" onClick={() => setQuery("")} aria-label="Clear search">✕</button>}
          </label>

          <div className="filters">
            <div className="filter-row">
              <div className="filter-label">Property type</div>
              <div className="chips">
                {types.map((t) => (
                  <button
                    key={t}
                    className={`chip ${t === typeFilter ? "active" : ""}`}
                    onClick={() => setTypeFilter(t as any)}
                    aria-pressed={t === typeFilter}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-row">
              <div className="filter-label">Max price</div>
              <div className="range-row">
                <input
                  type="range"
                  min={0}
                  max={200000}
                  step={1000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  aria-label="Maximum price"
                />
                <div className="price-badge">
  ₹{maxPrice.toLocaleString("en-IN")}
</div>

              </div>
            </div>

            <div className="filter-row">
              <div className="filter-label">Sort</div>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
                <option value="recommended">Recommended</option>
                <option value="priceAsc">Price: Low → High</option>
                <option value="priceDesc">Price: High → Low</option>
              </select>
            </div>

            <div className="filter-actions">
              <button
                className="reset-btn"
                onClick={() => {
                  setQuery("");
                  setTypeFilter("All");
                  setMaxPrice(150000);
                  setSortBy("recommended");
                }}
              >
                Reset filters
              </button>
            </div>
          </div>
        </div>

        <div className="list-header">
          <div className="lh-left">Listings</div>
          <div className="lh-right">
            <span className="badge">{filtered.length}</span>
          </div>
        </div>

        <div className="list">
          {filtered.map((p) => (
            <article
              key={p.id}
              className={`card ${selected?.id === p.id ? "selected" : ""}`}
              onClick={() => handleSelect(p)}
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter") handleSelect(p); }}
              role="button"
            >
              <div className="thumb-wrap">
                <img src={p.image} alt={p.title} className="thumb" />
              </div>
              <div className="card-body">
                <div className="card-top">
                  <div className="card-title">{p.title}</div>
                 <div className="card-price">₹{p.price.toLocaleString("en-IN")}</div>

                </div>
                <div className="meta-row">
                  <span className="tag">{p.type}</span>
                  <div className="desc">{p.description}</div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="footer-left">Visible: <strong>{visibleList.length}</strong></div>
          <div className="footer-right">Last viewed saved in session</div>
        </div>
      </aside>

      <main className="pf-main">
        <div className="topbar">
          <div className="top-left">
            <button className="mobile-open" onClick={() => setSidebarOpen(true)} aria-hidden={sidebarOpen}>☰</button>
            <div className="result-text">Showing <strong>{filtered.length}</strong> results</div>
          </div>

          <div className="top-right">
            <button className="ghost" onClick={() => { window.location.reload(); }}>Refresh</button>
          </div>
        </div>

        <div className="map-container">
          <MapView
            properties={filtered as Property[]}
            onSelect={(p: Property) => handleSelect(p)}
            onVisibleChange={(visible: Property[]) => setVisibleList(visible)}
          />
        </div>

        {selected && (
          <div className="floating">
            <img src={selected.image} className="float-img" alt={selected.title} />
            <div className="float-info">
              <div className="float-title">{selected.title}</div>
              <div className="float-meta">
                <span className="tag small">{selected.type}</span>
                <span className="price">₹{selected.price.toLocaleString()}</span>
              </div>
              <div className="float-desc">{selected.description}</div>
              <div className="float-actions">
                <a className="primary" href={`/property/${selected.id}`} onClick={() => {
                  try { const raw = sessionStorage.getItem("lastViewedProperties"); const arr = raw ? JSON.parse(raw) : []; const unique = [selected.id, ...arr.filter((x:any) => x !== selected.id)].slice(0,10); sessionStorage.setItem("lastViewedProperties", JSON.stringify(unique)); } catch {}
                }}>Open</a>
                <button className="ghost" onClick={() => setSelected(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </main>

      <style jsx>{`
        :root{
          --bg:#0b1220;
          --panel:#0f1724;
          --muted:#9aa4b2;
          --accent:#00e1a1;
          --card:#0c1116;
          --glass: rgba(255,255,255,0.03);
        }

        .pf-root {
          display: flex;
          height: 100vh;
          background: linear-gradient(180deg, #071025 0%, #071b2a 100%);
          color: #e6eef6;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
        }

        /* SIDEBAR */
        .pf-sidebar {
          width: 360px;
          max-width: 90%;
          background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.02));
          border-right: 1px solid rgba(255,255,255,0.03);
          display: flex;
          flex-direction: column;
          transition: transform .28s cubic-bezier(.2,.9,.2,1), width .2s;
          z-index: 60;
          box-shadow: 0 8px 30px rgba(2,6,23,0.5);
        }
        .pf-sidebar.closed { transform: translateX(-100%); width: 0; overflow: hidden; position: absolute; left: 0; top: 0; bottom: 0;}
        .pf-sidebar.open { transform: translateX(0); }

        .pf-sidebar-top {
          display:flex;
          align-items:center;
          justify-content:space-between;
          padding:18px 18px;
          gap:8px;
        }
        .brand { display:flex; gap:12px; align-items:center;}
        .logo { font-size:28px; }
        .title { font-weight:700; font-size:16px; color:#fff; }
        .subtitle { font-size:12px; color:var(--muted); }

        .collapse-btn {
          background: transparent;
          color: var(--muted);
          border:1px solid rgba(255,255,255,0.03);
          padding:6px 8px;
          border-radius:8px;
          cursor:pointer;
        }

        .pf-controls { padding: 12px 16px 6px; }

        .search { position:relative; }
        .search input {
          width:100%;
          padding:10px 40px 10px 12px;
          border-radius:10px;
          border:none;
          background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
          color: #fff;
          outline: none;
        }
        .search .clear { position:absolute; right:8px; top:6px; bottom:6px; background:transparent; border:none; color:var(--muted); cursor:pointer; padding:6px 8px; }

        .filters { margin-top:12px; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.02);}
        .filter-row { margin-top:8px; }
        .filter-label { color: var(--muted); font-size:12px; margin-bottom:6px; }
        .chips { display:flex; gap:8px; flex-wrap:wrap; }
        .chip {
          padding:8px 12px;
          background:transparent;
          border:1px solid rgba(255,255,255,0.03);
          color:var(--muted);
          border-radius:999px;
          cursor:pointer;
          font-size:13px;
        }
        .chip.active {
          background: linear-gradient(90deg, rgba(0,225,161,0.18), rgba(0,225,161,0.08));
          color: #00221a;
          border: none;
          box-shadow: 0 6px 18px rgba(0,225,161,0.06);
        }

        .range-row { display:flex; gap:12px; align-items:center; }
        input[type="range"] { width: 100%; }
        .price-badge { min-width:96px; text-align:right; color:var(--accent); font-weight:700; }

        .select { width:100%; padding:8px; border-radius:8px; background:transparent; color:#fff; border:1px solid rgba(255,255,255,0.03); }

        .filter-actions { margin-top:12px; }
        .reset-btn { width:100%; padding:10px; border-radius:10px; border:none; background: rgba(255,255,255,0.03); color:var(--muted); cursor:pointer; }

        .list-header { display:flex; justify-content:space-between; align-items:center; padding:12px 16px; margin-top:8px; border-bottom:1px solid rgba(255,255,255,0.02); }
        .badge { background: linear-gradient(90deg,#00e1a1,#7ce6c7); color:#001914; padding:4px 8px; border-radius:999px; font-weight:700; }

        .list { overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:12px; }

        .card {
          display:flex;
          gap:12px;
          background: linear-gradient(180deg, rgba(255,255,255,0.01), rgba(0,0,0,0.02));
          border-radius:12px;
          padding:10px;
          cursor:pointer;
          border:1px solid rgba(255,255,255,0.02);
          transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
        }
        .card:hover { transform: translateY(-6px); box-shadow: 0 10px 30px rgba(2,6,23,0.5); border-color: rgba(0,225,161,0.12); }
        .card.selected { outline: 2px solid rgba(0,225,161,0.12); }

        .thumb-wrap { width:120px; height:86px; flex-shrink:0; border-radius:8px; overflow:hidden; background:linear-gradient(180deg,#0b1116,#081018); display:flex; align-items:center; justify-content:center; }
        .thumb { width:100%; height:100%; object-fit:cover; display:block; }

        .card-body { flex:1; display:flex; flex-direction:column; gap:8px; }
        .card-top { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; }
        .card-title { font-weight:700; font-size:14px; color:#fff; }
        .card-price { color:var(--accent); font-weight:800; }
        .meta-row { display:flex; gap:10px; align-items:center; justify-content:space-between; }
        .tag { background: rgba(255,255,255,0.03); color:var(--muted); padding:4px 8px; border-radius:8px; font-size:12px; }
        .desc { color:var(--muted); font-size:13px; line-height:1.2; flex:1; text-overflow:ellipsis; overflow:hidden; max-height:2.4em; }

        .sidebar-footer { padding:12px 16px; display:flex; justify-content:space-between; align-items:center; font-size:13px; color:var(--muted); border-top:1px solid rgba(255,255,255,0.02); }

        /* MAIN / MAP */
        .pf-main { flex:1; display:flex; flex-direction:column; position:relative; }
        .topbar { height:56px; display:flex; align-items:center; justify-content:space-between; padding:0 16px; background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01)); border-bottom:1px solid rgba(255,255,255,0.02); }
        .mobile-open { display:none; background:transparent; border:none; color:var(--muted); font-size:20px; cursor:pointer; }
        .result-text { color:var(--muted); }

        .map-container { flex:1; position:relative; }

        .floating {
          position:absolute;
          right:24px;
          bottom:24px;
          width:360px;
          display:flex;
          gap:12px;
          background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
          border-radius:12px;
          padding:12px;
          box-shadow: 0 18px 60px rgba(2,6,23,0.6);
          border:1px solid rgba(255,255,255,0.03);
          z-index:50;
        }
        .float-img { width:120px; height:90px; object-fit:cover; border-radius:8px; flex-shrink:0; }
        .float-title { font-weight:700; font-size:15px; color:#fff; }
        .float-meta { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:6px; }
        .float-desc { color:var(--muted); font-size:13px; margin-top:8px; }

        .float-actions { margin-top:8px; display:flex; gap:8px; }
        .primary { background: linear-gradient(90deg,#00e1a1,#7ce6c7); color:#002214; padding:8px 12px; border-radius:8px; text-decoration:none; font-weight:700; }
        .ghost { background:transparent; border:1px solid rgba(255,255,255,0.03); color:var(--muted); padding:8px 12px; border-radius:8px; cursor:pointer; }

        /* responsive */
        @media (max-width: 980px) {
          .pf-sidebar { position:absolute; left:0; top:0; bottom:0; width:300px; z-index:80; }
          .pf-sidebar.closed { transform: translateX(-110%); }
          .mobile-open { display:inline-block; margin-right:12px; }
          .floating { left:50%; transform:translateX(-50%); right:auto; width:calc(100% - 40px); bottom:16px; }
        }

        @media (max-width: 640px) {
          .pf-root { flex-direction:column; }
          .pf-sidebar { width:100%; position:relative; transform:none; max-height:42vh; overflow:auto; }
          .pf-sidebar.closed { transform: translateY(-110%); }
          .pf-main { height: calc(100vh - 42vh); }
          .floating { width: calc(100% - 40px); left:50%; transform:translateX(-50%); right:auto; bottom:12px; }
        }
      `}</style>
    </div>
  );
}