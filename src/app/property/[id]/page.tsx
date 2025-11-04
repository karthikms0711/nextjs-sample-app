"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { properties } from "../../../app/data/properties";




export default function PropertyDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const property = properties.find((p) => String(p.id) === String(id));

  if (!property) {
    return (
      <div className="details-wrapper">
        <h2>Property not found</h2>
        <button className="btn primary" onClick={() => router.push("/")}>
          ← Back to Home
        </button>

        <style jsx global>{`
          .details-wrapper {
            height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: linear-gradient(180deg, #0a0f1f 0%, #030509 100%);
            color: #eaf7f3;
            font-family: Inter, system-ui, sans-serif;
          }

          h2 {
            margin-bottom: 20px;
            font-size: 22px;
            color: #fff;
          }

          .btn.primary {
            background: linear-gradient(90deg, #00e1a1, #6fe6be);
            color: #002514;
            padding: 10px 18px;
            border: none;
            border-radius: 10px;
            font-weight: 700;
            cursor: pointer;
            box-shadow: 0 8px 20px rgba(0, 226, 161, 0.25);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="property-details">
      <div className="page-shell">
        <header className="header">
          <button className="back-btn" onClick={() => router.back()}>
            ← Back
          </button>
          <div className="header-right">
            <span className="badge">Listing</span>
            <span className="id">ID: {property.id}</span>
          </div>
        </header>

        <main className="content">
          <section className="left">
            <div className="main-image">
              <img src={property.image} alt={property.title} />
            </div>

            <div className="thumbs">
              <div className="thumb">
                <img src={property.image} alt="thumb" />
              </div>
              <div className="thumb">
                <img src={property.image} alt="thumb" />
              </div>
              <div className="thumb more">+3</div>
            </div>
          </section>

          <aside className="right">
            <h1 className="title">{property.title}</h1>

            <div className="meta">
              <span className="type">{property.type}</span>
              <span className="price">₹{property.price.toLocaleString()}</span>
            </div>

            <p className="desc">{property.description}</p>

            <div className="info">
              <div>
                <span className="label">Location</span>
                <span className="value">
                  Lat: {property.lat}, Lng: {property.lng}
                </span>
              </div>
              <div>
                <span className="label">Status</span>
                <span className="value">Available</span>
              </div>
              <div>
                <span className="label">Views</span>
                <span className="value">—</span>
              </div>
              <div>
                <span className="label">Saved</span>
                <span className="value">—</span>
              </div>
            </div>

            <div className="actions">
              <button
                className="btn primary"
                onClick={() => alert("Booking feature coming soon!")}
              >
                Book this property
              </button>
              <a
                className="btn outline"
                href={`/property/${property.id}`}
                onClick={() => {
                  try {
                    const raw = sessionStorage.getItem("lastViewedProperties");
                    const arr: (number | string)[] = raw ? JSON.parse(raw) : [];
                    const unique = [
                      property.id,
                      ...arr.filter((x) => x !== property.id),
                    ].slice(0, 10);
                    sessionStorage.setItem(
                      "lastViewedProperties",
                      JSON.stringify(unique)
                    );
                  } catch {}
                }}
              >
                Open full page
              </a>
            </div>
          </aside>
        </main>
      </div>

      <style jsx global>{`
        /* Root layout */
        .property-details {
          min-height: 100vh;
          background: radial-gradient(
              circle at 20% 20%,
              rgba(0, 225, 161, 0.05) 0%,
              rgba(0, 0, 0, 0.9) 100%
            ),
            linear-gradient(180deg, #050910 0%, #010308 100%);
          color: #eaf7f3;
          font-family: Inter, system-ui, sans-serif;
          padding: 32px;
          display: flex;
          justify-content: center;
        }

        .page-shell {
          max-width: 1150px;
          width: 100%;
          display: flex;
          flex-direction: column;
        }

        /* Header */
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .back-btn {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #a9b3c1;
          padding: 8px 12px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .back-btn:hover {
          color: #fff;
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-1px);
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .badge {
          background: rgba(0, 225, 161, 0.1);
          color: #00e1a1;
          padding: 6px 10px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 13px;
        }
        .id {
          color: #7f8a9c;
          font-size: 13px;
        }

        /* Main content grid */
        .content {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 28px;
          padding: 24px;
          background: rgba(255, 255, 255, 0.04);
          border-radius: 16px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.06);
        }

        /* Left column (image area) */
        .left {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .main-image {
          border-radius: 12px;
          overflow: hidden;
          background: #0e1627;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.5);
        }

        .main-image img {
          width: 100%;
          height: 460px;
          object-fit: cover;
        }

        .thumbs {
          display: flex;
          gap: 10px;
        }

        .thumb {
          width: 80px;
          height: 60px;
          border-radius: 8px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .thumb.more {
          display: flex;
          align-items: center;
          justify-content: center;
          color: #a0a9b8;
          font-weight: 700;
          font-size: 15px;
        }

        /* Right column (details) */
        .right {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .title {
          font-size: 22px;
          color: #fff;
          margin: 0;
          font-weight: 800;
        }

        .meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 8px;
        }

        .type {
          color: #9ca9b5;
          background: rgba(255, 255, 255, 0.08);
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 13px;
        }

        .price {
          color: #00e1a1;
          font-size: 18px;
          font-weight: 900;
        }

        .desc {
          color: #b3c0cd;
          line-height: 1.6;
          font-size: 14px;
          margin-top: 8px;
        }

        .info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 12px;
        }

        .info div {
          background: rgba(255, 255, 255, 0.05);
          padding: 10px;
          border-radius: 8px;
        }

        .label {
          display: block;
          font-size: 12px;
          color: #9ca9b5;
          margin-bottom: 4px;
        }

        .value {
          color: #fff;
          font-weight: 700;
          font-size: 13px;
        }

        .actions {
          display: flex;
          gap: 12px;
          margin-top: 16px;
        }

        .btn {
          padding: 10px 14px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .btn.primary {
          background: linear-gradient(90deg, #00e1a1, #4edbb6);
          color: #002514;
          border: none;
          box-shadow: 0 10px 25px rgba(0, 226, 161, 0.2);
        }

        .btn.outline {
          background: transparent;
          color: #a0a9b8;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .btn.outline:hover {
          color: #fff;
          border-color: rgba(255, 255, 255, 0.25);
        }

        /* Responsive */
        @media (max-width: 960px) {
          .content {
            grid-template-columns: 1fr;
          }
          .main-image img {
            height: 340px;
          }
        }
      `}</style>
    </div>
  );
}