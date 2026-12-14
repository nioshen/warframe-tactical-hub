"""Milestone 1: Static price snapshot fetcher for warframe.market.

Queries public warframe.market order books with strict rate-limiting (~2.5 req/s)
and outputs src/data/generated/market.json for Prime Sets, key Mods, and Arcanes.
"""

from __future__ import annotations

import json
import statistics
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

OUT_FILE = Path(__file__).resolve().parent.parent / "src" / "data" / "generated" / "market.json"

HEADERS = {
    "Accept": "application/json",
    "Language": "en",
    "Platform": "pc",
    "User-Agent": "TennoTacticalHub/1.1",
}

PRIME_SETS: list[dict[str, Any]] = [
    {"id": "revenant-prime", "slug": "revenant_prime_set", "nameZh": "Revenant Prime 套組", "nameEn": "Revenant Prime Set", "era": "Axi / Neo", "ducats": 160},
    {"id": "wisp-prime", "slug": "wisp_prime_set", "nameZh": "Wisp Prime 套組", "nameEn": "Wisp Prime Set", "era": "Neo / Axi", "ducats": 215},
    {"id": "khora-prime", "slug": "khora_prime_set", "nameZh": "Khora Prime 套組", "nameEn": "Khora Prime Set", "era": "Meso / Axi", "ducats": 205},
    {"id": "nekros-prime", "slug": "nekros_prime_set", "nameZh": "Nekros Prime 套組", "nameEn": "Nekros Prime Set", "era": "Vaulted / Aya", "ducats": 205},
    {"id": "saryn-prime", "slug": "saryn_prime_set", "nameZh": "Saryn Prime 套組", "nameEn": "Saryn Prime Set", "era": "Vaulted / Aya", "ducats": 160},
    {"id": "volt-prime", "slug": "volt_prime_set", "nameZh": "Volt Prime 套組", "nameEn": "Volt Prime Set", "era": "Baro / Aya", "ducats": 205},
    {"id": "rhino-prime", "slug": "rhino_prime_set", "nameZh": "Rhino Prime 套組", "nameEn": "Rhino Prime Set", "era": "Vaulted / Aya", "ducats": 205},
    {"id": "mesa-prime", "slug": "mesa_prime_set", "nameZh": "Mesa Prime 套組", "nameEn": "Mesa Prime Set", "era": "Vaulted / Aya", "ducats": 205},
    {"id": "gauss-prime", "slug": "gauss_prime_set", "nameZh": "Gauss Prime 套組", "nameEn": "Gauss Prime Set", "era": "Lith / Neo / Axi", "ducats": 205},
    {"id": "protea-prime", "slug": "protea_prime_set", "nameZh": "Protea Prime 套組", "nameEn": "Protea Prime Set", "era": "Lith / Meso / Axi", "ducats": 190},
    {"id": "xaku-prime", "slug": "xaku_prime_set", "nameZh": "Xaku Prime 套組", "nameEn": "Xaku Prime Set", "era": "Lith / Neo / Axi", "ducats": 205},
    {"id": "nova-prime", "slug": "nova_prime_set", "nameZh": "Nova Prime 套組", "nameEn": "Nova Prime Set", "era": "Vaulted / Aya", "ducats": 160},
    {"id": "burston-prime", "slug": "burston_prime_set", "nameZh": "伯斯頓 Prime 套組", "nameEn": "Burston Prime Set", "era": "Evergreen Relics", "ducats": 90},
    {"id": "glaive-prime", "slug": "glaive_prime_set", "nameZh": "戰刃 Prime 套組", "nameEn": "Glaive Prime Set", "era": "Vaulted / Aya", "ducats": 135},
    {"id": "rubico-prime", "slug": "rubico_prime_set", "nameZh": "絕路 Prime 套組", "nameEn": "Rubico Prime Set", "era": "Vaulted / Aya", "ducats": 135},
    {"id": "epitaph-prime", "slug": "epitaph_prime_set", "nameZh": "墓銘 Prime 套組", "nameEn": "Epitaph Prime Set", "era": "Meso / Neo / Axi", "ducats": 115},
]

KEY_ITEMS: dict[str, str] = {
    # Key Mods (app modId -> warframe.market url_name)
    "galvanized-chamber": "galvanized_chamber",
    "galvanized-aptitude": "galvanized_aptitude",
    "galvanized-diffusion": "galvanized_diffusion",
    "galvanized-hell": "galvanized_hell",
    "galvanized-steel": "galvanized_steel",
    "galvanized-shot": "galvanized_shot",
    "galvanized-savvy": "galvanized_savvy",
    "adaptation": "adaptation",
    "rolling-guard": "rolling_guard",
    "blind-rage": "blind_rage",
    "transient-fortitude": "transient_fortitude",
    "overextended": "overextended",
    "narrow-minded": "narrow_minded",
    "fleeting-expertise": "fleeting_expertise",
    "critical-delay": "critical_delay",
    "hunter-munitions": "hunter_munitions",
    "condition-overload": "condition_overload",
    "blood-rush": "blood_rush",
    "weeping-wounds": "weeping_wounds",
    "primed-continuity": "primed_continuity",
    "primed-flow": "primed_flow",
    "primed-target-cracker": "primed_target_cracker",
    "primed-heated-charge": "primed_heated_charge",
    "primed-ravage": "primed_ravage",
    "primed-point-blank": "primed_point_blank",
    "primed-chilling-grasp": "primed_chilling_grasp",
    "primed-cryo-rounds": "primed_cryo_rounds",
    "primed-pistol-gambit": "primed_pistol_gambit",
    "primed-reach": "primed_reach",
    "primed-pressure-point": "primed_pressure_point",
    "precision-intensify": "precision_intensify",
    "energy-nexus": "energy_nexus",
    "catalyzing-shields": "catalyzing_shields",
    "critical-deceleration": "critical_deceleration",
    "creeping-bullseye": "creeping_bullseye",
    "lethal-torrent": "lethal_torrent",
    "equilibrium": "equilibrium",
    # Key Arcanes (app arcaneId -> warframe.market url_name)
    "arcane-energize": "arcane_energize",
    "molt-augmented": "molt_augmented",
    "primary-merciless": "primary_merciless",
    "primary-deadhead": "primary_deadhead",
    "secondary-merciless": "secondary_merciless",
    "secondary-fortifier": "secondary_fortifier",
    "cascadia-flare": "cascadia_flare",
    "melee-influence": "melee_influence",
    "arcane-velocity": "arcane_velocity",
    "arcane-aegis": "arcane_aegis",
    "arcane-crepuscular": "arcane_crepuscular",
    "arcane-bellicose": "arcane_bellicose",
    "arcane-camisado": "arcane_camisado",
}


def fetch_top_sell_prices(slug: str) -> tuple[int, int] | None:
    """Fetch (minSellPlat, avgTop5Plat) from warframe.market v2 top orders, with v1 fallback."""
    v2_url = f"https://api.warframe.market/v2/orders/item/{slug}/top"
    try:
        req = urllib.request.Request(v2_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=15) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        sell_orders = (payload.get("data") or {}).get("sell") or []
        prices = sorted(
            int(o["platinum"])
            for o in sell_orders
            if isinstance(o, dict) and isinstance(o.get("platinum"), (int, float)) and o["platinum"] > 0
        )
        if prices:
            top5 = prices[:5]
            return prices[0], round(statistics.median(top5))
    except Exception:
        pass

    v1_url = f"https://api.warframe.market/v1/items/{slug}/orders"
    try:
        req = urllib.request.Request(v1_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=15) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        orders = (payload.get("payload") or {}).get("orders") or []
        prices = sorted(
            int(o["platinum"])
            for o in orders
            if isinstance(o, dict)
            and o.get("order_type") == "sell"
            and (o.get("user") or {}).get("status") in ("ingame", "online")
            and int(o.get("mod_rank", 0)) == 0
            and isinstance(o.get("platinum"), (int, float))
            and o["platinum"] > 0
        )
        if prices:
            top5 = prices[:5]
            return prices[0], round(statistics.median(top5))
    except Exception:
        pass
    return None


def main() -> None:
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    print("Fetching warframe.market price snapshot (rate-limited)...")

    prime_results: list[dict[str, Any]] = []
    item_results: dict[str, dict[str, Any]] = {}
    fetched_count = 0

    for ps in PRIME_SETS:
        res = fetch_top_sell_prices(ps["slug"])
        if res:
            min_p, avg_p = res
            fetched_count += 1
            ducats = int(ps["ducats"])
            prime_results.append(
                {
                    **ps,
                    "minSellPlat": min_p,
                    "avgPlat": avg_p,
                    "ducatsPerPlat": round(ducats / max(1, avg_p), 2),
                }
            )
        time.sleep(0.38)

    for item_id, slug in KEY_ITEMS.items():
        res = fetch_top_sell_prices(slug)
        if res:
            min_p, avg_p = res
            fetched_count += 1
            item_results[item_id] = {
                "slug": slug,
                "minSellPlat": min_p,
                "avgPlat": avg_p,
            }
        time.sleep(0.38)

    if fetched_count == 0 and OUT_FILE.exists():
        print("Warning: warframe.market unreachable; keeping existing market.json snapshot.")
        return

    output = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "warframe.market",
        "isFallback": fetched_count == 0,
        "primeSets": prime_results,
        "items": item_results,
    }
    OUT_FILE.write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(prime_results)} Prime sets and {len(item_results)} mods/arcanes to {OUT_FILE}")


if __name__ == "__main__":
    main()
