"""Build-time data pipeline for Tenno Tactical Hub.

Fetches open-source Warframe catalog data from WFCD/warframe-items,
cleans & normalizes stats, enriches with Traditional Chinese official names
and structured numeric mod effects, and writes lightweight JSON chunks into
src/data/generated/.
"""

from __future__ import annotations

import json
import lzma
import re
import urllib.request
from pathlib import Path
from typing import Any

from zh_dict import MOD_EFFECTS_OVERRIDE, translate_item_name

BASE_URL = "https://raw.githubusercontent.com/WFCD/warframe-items/master/data/json"
PUBLIC_EXPORT_INDEX_TC = "https://origin.warframe.com/PublicExport/index_tc.txt.lzma"
PUBLIC_EXPORT_MANIFEST = "https://content.warframe.com/PublicExport/Manifest"
OUT_DIR = Path(__file__).resolve().parent.parent / "src" / "data" / "generated"

POLARITY_MAP = {
    "madurai": "madurai",
    "vazarin": "vazarin",
    "naramon": "naramon",
    "zenurik": "zenurik",
    "unairu": "unairu",
    "penjaga": "penjaga",
    "umbra": "umbra",
    "aura": "aura",
    "universal": "universal",
}

STAT_REGEX_RULES: list[tuple[re.Pattern[str], str, float]] = [
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Health\b", re.I), "health", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Shield Capacity\b", re.I), "shield", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Armor\b", re.I), "armor", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Energy Max\b", re.I), "energy", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Sprint Speed\b", re.I), "sprint", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Ability Strength\b", re.I), "abilityStrength", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Ability Duration\b", re.I), "abilityDuration", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Ability Efficiency\b", re.I), "abilityEfficiency", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Ability Range\b", re.I), "abilityRange", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*(?:Damage|Melee Damage)\b", re.I), "baseDamage", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Multishot\b", re.I), "multishot", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Critical Chance\b", re.I), "critChance", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Critical Damage\b", re.I), "critMultiplier", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Status Chance\b", re.I), "statusChance", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*(?:Fire Rate|Attack Speed)\b", re.I), "fireRate", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Toxin\b", re.I), "toxin", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Cold\b", re.I), "cold", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Heat\b", re.I), "heat", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Electricity\b", re.I), "electricity", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Impact\b", re.I), "impact", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Puncture\b", re.I), "puncture", 0.01),
    (re.compile(r"([+-]?\d+(?:\.\d+)?)%\s*Slash\b", re.I), "slash", 0.01),
]


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def normalize_polarity(raw: Any) -> str | None:
    if not raw:
        return None
    if isinstance(raw, list):
        raw = raw[0] if raw else None
    if not isinstance(raw, str):
        return None
    key = raw.strip().lower()
    return POLARITY_MAP.get(key)


def fetch_json(filename: str) -> list[dict[str, Any]]:
    url = f"{BASE_URL}/{filename}"
    req = urllib.request.Request(url, headers={"User-Agent": "TennoTacticalHub/1.1"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


WFCD_I18N_TC_URL = f"{BASE_URL}/i18n/tc.json"


def fetch_tc_public_export() -> dict[str, str]:
    """Fetch official Traditional Chinese (tc) localization map by uniqueName."""
    tc_map: dict[str, str] = {}
    # 1. Primary: WFCD warframe-items i18n/tc.json (already extracted from DE PublicExport)
    try:
        req = urllib.request.Request(WFCD_I18N_TC_URL, headers={"User-Agent": "TennoTacticalHub/1.1"})
        with urllib.request.urlopen(req, timeout=35) as resp:
            i18n_data = json.loads(resp.read().decode("utf-8"))
        for uname, obj in i18n_data.items():
            if not isinstance(obj, dict):
                continue
            name_val = obj.get("name")
            if isinstance(name_val, str) and name_val.strip():
                tc_map[uname] = re.sub(r"<[^>]+>", "", name_val).strip()
        if tc_map:
            print(f"Loaded {len(tc_map)} Traditional Chinese entries from WFCD i18n/tc.json.")
            return tc_map
    except Exception as exc:
        print(f"Info: WFCD i18n/tc.json unavailable ({exc}); trying DE PublicExport...")

    # 2. Fallback: DE PublicExport index_tc.txt.lzma
    try:
        req = urllib.request.Request(PUBLIC_EXPORT_INDEX_TC, headers={"User-Agent": "TennoTacticalHub/1.1"})
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw_lzma = resp.read()
        index_text = lzma.decompress(raw_lzma).decode("utf-8", errors="ignore")
        targets = [
            line.strip()
            for line in index_text.splitlines()
            if line.strip().startswith(("ExportWarframes_tc.json", "ExportWeapons_tc.json", "ExportUpgrades_tc.json"))
        ]
        for manifest_entry in targets:
            m_url = f"{PUBLIC_EXPORT_MANIFEST}/{manifest_entry}"
            m_req = urllib.request.Request(m_url, headers={"User-Agent": "TennoTacticalHub/1.1"})
            with urllib.request.urlopen(m_req, timeout=30) as m_resp:
                payload = json.loads(m_resp.read().decode("utf-8", errors="ignore"), strict=False)
            for group_key in ("ExportWarframes", "ExportWeapons", "ExportUpgrades"):
                for entry in payload.get(group_key) or []:
                    uname = entry.get("uniqueName")
                    name = entry.get("name")
                    if isinstance(uname, str) and isinstance(name, str) and name.strip():
                        clean = re.sub(r"<[^>]+>", "", name).strip()
                        tc_map[uname] = clean
        print(f"Loaded {len(tc_map)} official Traditional Chinese entries from DE PublicExport.")
    except Exception as exc:
        print(f"Warning: DE PublicExport TC fetch skipped ({exc}); using zh_dict fallback.")
    return tc_map


def resolve_bilingual_name(
    name_en: str,
    unique_name: str | None,
    kind: str,
    tc_map: dict[str, str],
) -> tuple[str, list[str]]:
    name_zh, aliases = translate_item_name(name_en, kind)
    if unique_name and unique_name in tc_map:
        official_tc = tc_map[unique_name]
        # Use official TC when zh_dict did not provide a localized translation
        if name_zh == name_en and official_tc:
            name_zh = official_tc
        elif official_tc and official_tc != name_zh and official_tc not in aliases:
            aliases = [*aliases, official_tc]
    return name_zh, aliases


def build_warframes(raw_items: list[dict[str, Any]], tc_map: dict[str, str]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    result: list[dict[str, Any]] = []
    for item in raw_items:
        if item.get("productCategory") != "Suits":
            continue
        name_en = str(item.get("name", "")).strip()
        if not name_en or item.get("isPrime") is None and "Helminth" in name_en:
            continue
        item_id = slugify(name_en)
        if item_id in seen:
            continue
        seen.add(item_id)

        polarities = [
            p for p in (normalize_polarity(x) for x in (item.get("polarities") or [])) if p
        ]
        aura_pol = normalize_polarity(item.get("aura"))
        name_zh, aliases = resolve_bilingual_name(name_en, item.get("uniqueName"), "warframe", tc_map)

        result.append(
            {
                "id": item_id,
                "nameEn": name_en,
                "nameZh": name_zh,
                "aliases": aliases,
                "health": int(item.get("health") or 100),
                "shield": int(item.get("shield") or 100),
                "armor": int(item.get("armor") or 100),
                "energy": int(item.get("power") or 150),
                "sprint": round(float(item.get("sprintSpeed") or 1.0), 2),
                "auraPolarity": aura_pol,
                "polarities": polarities,
                "masteryReq": int(item.get("masteryReq") or 0),
                "isPrime": bool(item.get("isPrime")),
                "imageName": str(item.get("imageName") or ""),
            }
        )
    return sorted(result, key=lambda x: x["nameEn"])


def extract_weapon_stats(item: dict[str, Any]) -> dict[str, Any]:
    attacks = item.get("attacks") or []
    primary_attack = attacks[0] if attacks and isinstance(attacks[0], dict) else {}
    dmg_obj = item.get("damage") or primary_attack.get("damage") or {}
    if not isinstance(dmg_obj, dict):
        dmg_obj = {}

    breakdown: dict[str, float] = {}
    for k, v in dmg_obj.items():
        if isinstance(v, (int, float)) and v > 0 and k.lower() != "total":
            breakdown[k.lower()] = round(float(v), 2)

    base_damage = float(item.get("totalDamage") or primary_attack.get("totalDamage") or 0)
    if base_damage <= 0 and breakdown:
        base_damage = round(sum(breakdown.values()), 2)

    crit_chance = float(item.get("criticalChance") or primary_attack.get("crit_chance") or 0)
    if crit_chance > 1.0:
        crit_chance = crit_chance / 100.0
    crit_mult = float(item.get("criticalMultiplier") or primary_attack.get("crit_mult") or 2.0)
    status_chance = float(item.get("procChance") or primary_attack.get("status_chance") or 0)
    if status_chance > 1.0:
        status_chance = status_chance / 100.0

    multishot = float(item.get("multishot") or primary_attack.get("shot_type") and 1 or 1)
    if multishot <= 0:
        multishot = 1.0
    fire_rate = float(item.get("fireRate") or primary_attack.get("speed") or 1.0)
    magazine = int(item.get("magazineSize") or 0)
    reload_time = round(float(item.get("reloadTime") or 1.5), 2)

    return {
        "baseDamage": round(base_damage, 2),
        "damageBreakdown": breakdown,
        "critChance": round(crit_chance, 4),
        "critMultiplier": round(crit_mult, 2),
        "statusChance": round(status_chance, 4),
        "multishot": round(multishot, 2),
        "fireRate": round(fire_rate, 2),
        "magazine": magazine,
        "reload": reload_time,
    }


def build_weapons(
    primary_raw: list[dict[str, Any]],
    secondary_raw: list[dict[str, Any]],
    melee_raw: list[dict[str, Any]],
    tc_map: dict[str, str],
) -> list[dict[str, Any]]:
    seen: set[str] = set()
    result: list[dict[str, Any]] = []

    sources = [
        ("Primary", primary_raw),
        ("Secondary", secondary_raw),
        ("Melee", melee_raw),
    ]
    for category, items in sources:
        for item in items:
            if item.get("excludeFromCodex") and not item.get("isPrime"):
                continue
            name_en = str(item.get("name", "")).strip()
            if not name_en:
                continue
            item_type = str(item.get("type", ""))
            if any(skip in item_type for skip in ("Arch-Gun", "Arch-Melee", "Amp", "Kitgun", "Zaw")):
                if "Kitgun" not in item_type and "Zaw" not in item_type:
                    continue
            item_id = slugify(name_en)
            if item_id in seen:
                continue

            stats = extract_weapon_stats(item)
            if stats["baseDamage"] < 5:
                continue

            seen.add(item_id)
            polarities = [
                p for p in (normalize_polarity(x) for x in (item.get("polarities") or [])) if p
            ]
            stance_pol = normalize_polarity(item.get("stancePolarity"))
            max_rank = 40 if name_en.startswith(("Kuva ", "Tenet ", "Coda ")) or name_en == "Paracesis" else 30
            name_zh, aliases = resolve_bilingual_name(name_en, item.get("uniqueName"), "weapon", tc_map)

            weapon_class = "Shotgun" if "Shotgun" in item_type else category
            result.append(
                {
                    "id": item_id,
                    "category": category,
                    "weaponClass": weapon_class,
                    "nameEn": name_en,
                    "nameZh": name_zh,
                    "aliases": aliases,
                    "maxRank": max_rank,
                    "polarities": polarities,
                    "stancePolarity": stance_pol,
                    "masteryReq": int(item.get("masteryReq") or 0),
                    "imageName": str(item.get("imageName") or ""),
                    **stats,
                }
            )
    return sorted(result, key=lambda x: (x["category"], x["nameEn"]))


def parse_effects_from_stats(stats_lines: list[str]) -> dict[str, float]:
    effects: dict[str, float] = {}
    for line in stats_lines:
        clean = re.sub(r"<[^>]+>", "", line).strip()
        for pattern, key, scale in STAT_REGEX_RULES:
            m = pattern.search(clean)
            if m:
                val = round(float(m.group(1)) * scale, 4)
                effects[key] = effects.get(key, 0.0) + val
    return effects


def map_mod_compat(compat_name: str, mod_type: str, is_aura: bool, is_stance: bool, is_augment: bool = False) -> str | None:
    if is_aura:
        return "Aura"
    if is_stance:
        return "Stance"
    c = compat_name.upper()
    t = mod_type.upper()
    if c in ("WARFRAME", "AURA") or "WARFRAME" in t or (is_augment and "WARFRAME" in t):
        return "Warframe"
    if c in ("RIFLE", "BOW", "SNIPER", "ASSAULT RIFLE") or "PRIMARY" in t and "SHOTGUN" not in c:
        return "Rifle"
    if c == "SHOTGUN" or "SHOTGUN" in t:
        return "Shotgun"
    if c == "PRIMARY":
        return "Primary"
    if c in ("PISTOL", "SECONDARY") or "SECONDARY" in t:
        return "Secondary"
    if c in ("MELEE", "CLAWS") or "MELEE" in t:
        return "Melee"
    if is_augment and not any(x in c for x in ("RAILJACK", "ARCHWING", "NECRAMECH")):
        return "Warframe"
    return None


def build_mods(raw_mods: list[dict[str, Any]], tc_map: dict[str, str]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    result: list[dict[str, Any]] = []

    for item in raw_mods:
        if item.get("isAugment") and not item.get("levelStats"):
            continue
        if item.get("conclaveOnly") or item.get("transmutable") is False and "Riven" in str(item.get("name", "")):
            continue
        name_en = str(item.get("name", "")).strip()
        if not name_en or "Riven Mod" in name_en or "Requiem" in name_en:
            continue

        compat_raw = str(item.get("compatName") or "")
        mod_type = str(item.get("type") or "")
        mod_type_upper = mod_type.upper()
        if any(skip in mod_type_upper for skip in ("PARAZON", "ARCHWING", "NECRAMECH", "COMPANION", "KAVAT", "KUBROW", "SENTINEL", "CONCLAVE", "PECULIAR", "PLEXUS", "RAILJACK")):
            continue
        if any(skip in compat_raw.upper() for skip in ("ARCHWING", "NECRAMECH", "COMPANION", "BEAST", "ROBOTIC", "SENTINEL", "KAVAT", "KUBROW", "PARAZON", "PLEXUS", "SHAWZIN")):
            continue

        is_aura = "AURA" in mod_type_upper or compat_raw.upper() == "AURA"
        is_stance = "STANCE" in mod_type_upper or item.get("category") == "Stance"
        is_augment = bool(item.get("isAugment"))
        compat = map_mod_compat(compat_raw, mod_type, is_aura, is_stance, is_augment)
        if not compat:
            continue

        level_stats = item.get("levelStats") or []
        if not level_stats and not is_stance:
            continue

        max_stats_obj = level_stats[-1] if level_stats else {}
        stats_en = [
            re.sub(r"<[^>]+>", "", str(s)).replace("\\n", " ").replace("\n", " ").strip()
            for s in (max_stats_obj.get("stats") or [])
            if str(s).strip()
        ]
        if not stats_en and not is_stance:
            continue

        mod_id = slugify(name_en)
        if mod_id in seen:
            continue
        seen.add(mod_id)

        base_drain = int(item.get("baseDrain") or 2)
        fusion_limit = int(item.get("fusionLimit") or 0)
        max_drain = abs(base_drain) + fusion_limit
        if is_aura or is_stance:
            # In Warframe, Aura/Stance mods grant capacity (positive value stored as maxDrain)
            max_drain = max(abs(base_drain) + fusion_limit, 7 if is_aura else 5)

        is_exilus = bool(item.get("isUtility"))
        slot_type = "aura" if is_aura else "stance" if is_stance else "exilus" if is_exilus else "normal"
        polarity = normalize_polarity(item.get("polarity")) or "madurai"

        effects = parse_effects_from_stats(stats_en)
        if name_en in MOD_EFFECTS_OVERRIDE:
            effects = MOD_EFFECTS_OVERRIDE[name_en]

        name_zh, aliases = resolve_bilingual_name(name_en, item.get("uniqueName"), "mod", tc_map)

        result.append(
            {
                "id": mod_id,
                "nameEn": name_en,
                "nameZh": name_zh,
                "aliases": aliases,
                "compat": compat,
                "slotType": slot_type,
                "polarity": polarity,
                "maxDrain": max_drain,
                "statsTextEn": stats_en,
                "effects": effects,
                "rarity": str(item.get("rarity") or "Common"),
            }
        )

    return sorted(result, key=lambda x: (x["compat"], x["nameEn"]))


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print("Fetching WFCD/warframe-items JSON datasets...")

    tc_map = fetch_tc_public_export()
    warframes_raw = fetch_json("Warframes.json")
    primary_raw = fetch_json("Primary.json")
    secondary_raw = fetch_json("Secondary.json")
    melee_raw = fetch_json("Melee.json")
    mods_raw = fetch_json("Mods.json")

    warframes = build_warframes(warframes_raw, tc_map)
    weapons = build_weapons(primary_raw, secondary_raw, melee_raw, tc_map)
    mods = build_mods(mods_raw, tc_map)

    (OUT_DIR / "warframes.json").write_text(json.dumps(warframes, ensure_ascii=False), encoding="utf-8")
    (OUT_DIR / "weapons.json").write_text(json.dumps(weapons, ensure_ascii=False), encoding="utf-8")
    (OUT_DIR / "mods.json").write_text(json.dumps(mods, ensure_ascii=False), encoding="utf-8")

    wf_tc = sum(1 for w in warframes if w["nameZh"] != w["nameEn"])
    wp_tc = sum(1 for w in weapons if w["nameZh"] != w["nameEn"])
    md_tc = sum(1 for m in mods if m["nameZh"] != m["nameEn"])
    print(f"Generated {len(warframes)} warframes ({wf_tc} localized), {len(weapons)} weapons ({wp_tc} localized), {len(mods)} mods ({md_tc} localized) into {OUT_DIR}")


if __name__ == "__main__":
    main()
