#!/usr/bin/env python3
"""Reclassify stocks into 11 global standard sectors + remove 117th exchange by size."""
import sqlite3
import os

DB = os.path.join(os.path.dirname(__file__), "..", "data", "stocks.db")

SECTOR_MAP = {
    "communication services": "Communication Services",
    "communications": "Communication Services",
    "telecom": "Communication Services",
    "telecommunications": "Communication Services",
    "media": "Communication Services",
    "entertainment": "Communication Services",
    "consumer discretionary": "Consumer Discretionary",
    "consumer cyclical": "Consumer Discretionary",
    "academic & educational services": "Consumer Discretionary",
    "academic and educational services": "Consumer Discretionary",
    "services": "Consumer Discretionary",
    "distributor": "Consumer Discretionary",
    "distributors": "Consumer Discretionary",
    "leisure products": "Consumer Discretionary",
    "consumer staples": "Consumer Staples",
    "consumer non-cyclical": "Consumer Staples",
    "consumer non-cyclicals": "Consumer Staples",
    "consumer goods": "Consumer Staples",
    "energy": "Energy",
    "financials": "Financials",
    "financial": "Financials",
    "financial services": "Financials",
    "health care": "Health Care",
    "healthcare": "Health Care",
    "industrials": "Industrials",
    "industrial": "Industrials",
    "industrial goods": "Industrials",
    "information technology": "Information Technology",
    "technology": "Information Technology",
    "software": "Information Technology",
    "communication equipment": "Information Technology",
    "communication equipments": "Information Technology",
    "materials": "Materials",
    "basic materials": "Materials",
    "real estate": "Real Estate",
    "utilities": "Utilities",
}

STANDARD = {
    "Communication Services", "Consumer Discretionary", "Consumer Staples", "Energy",
    "Financials", "Health Care", "Industrials", "Information Technology", "Materials",
    "Real Estate", "Utilities",
}

def map_sector(raw):
    if not raw:
        return None
    s = raw.strip()
    if s in STANDARD:
        return s
    key = s.lower()
    if key in SECTOR_MAP:
        return SECTOR_MAP[key]
    for k, v in SECTOR_MAP.items():
        if k in key or key in k:
            return v
    return s

def main():
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    rows = c.execute("SELECT DISTINCT sector FROM stocks").fetchall()
    for (sec,) in rows:
        if not sec:
            continue
        mapped = map_sector(sec)
        if mapped and mapped != sec:
            c.execute("UPDATE stocks SET sector=? WHERE sector=?", (mapped, sec))
            print(f"{sec!r} -> {mapped!r} ({c.rowcount})")
    for dead in ("Distributor", "Distributors", "Leisure Products"):
        c.execute("UPDATE stocks SET sector=? WHERE sector=?", ("Consumer Discretionary", dead))
        if c.rowcount:
            print(f"forced {dead} -> Consumer Discretionary ({c.rowcount})")
    conn.commit()
    print("\nSectors now:")
    for r in c.execute("SELECT sector, COUNT(*) FROM stocks GROUP BY sector ORDER BY 2 DESC"):
        print(" ", r)

    exs = c.execute(
        "SELECT exchange_code, stock_exchange, COUNT(*) n FROM stocks GROUP BY exchange_code ORDER BY n DESC, exchange_code"
    ).fetchall()
    print(f"\nExchanges: {len(exs)}")
    if len(exs) >= 117:
        code, name, n = exs[116]
        print(f"Removing 117th: {name} ({code}) n={n}")
        c.execute("DELETE FROM stocks WHERE exchange_code=?", (code,))
        print("deleted", c.rowcount)
        conn.commit()
    else:
        print("Fewer than 117 exchanges — skip removal")
    conn.close()
    print("DONE")

if __name__ == "__main__":
    main()
