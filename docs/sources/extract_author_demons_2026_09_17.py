from __future__ import annotations

import hashlib
import json
import re
import shutil
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[2]
INPUT = ROOT / "materiale" / "lista_carte_2020260917.xlsx"
SNAPSHOT = ROOT / "docs" / "sources" / "lista-carte-2026-09-17.xlsx"
JSON_OUTPUT = ROOT / "docs" / "sources" / "author-demons-2026-09-17.json"
TS_OUTPUT = ROOT / "src" / "content" / "author-demons.ts"
SOURCE_PATH = "docs/sources/lista-carte-2026-09-17.xlsx"
SHEET_NAME = "demoni"

ELEMENT_CODES = {
    "W": "Acqua",
    "A": "Aria",
    "E": "Etere",
    "F": "Fuoco",
    "T": "Terra",
}


def clean(value: object) -> str:
    return "" if value is None else str(value).strip()


def slug(value: str) -> str:
    normalized = value.lower().replace("’", "-").replace("'", "-")
    normalized = re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")
    return f"author-demon-{normalized}"


def parse_cost(value: object) -> dict[str, object]:
    raw_source = clean(value)
    if not raw_source:
        raise ValueError("Costo vuoto")
    if re.fullmatch(r"\d+", raw_source):
        total = int(raw_source)
        return {
            "costRaw": str(total),
            "costSourceRaw": raw_source,
            "costTotal": total,
            "costElement": None,
            "costMinimum": None,
        }
    match = re.fullmatch(r"(\d+)\s*([WAEFT])\s*(?:\+\s*(\d+))?", raw_source.upper())
    if not match:
        raise ValueError(f"Costo non riconosciuto: {raw_source!r}")
    minimum = int(match.group(1))
    generic = int(match.group(3) or 0)
    code = match.group(2)
    return {
        "costRaw": f"{minimum}{code}" + (f"+{generic}" if generic else ""),
        "costSourceRaw": raw_source,
        "costTotal": minimum + generic,
        "costElement": ELEMENT_CODES[code],
        "costMinimum": minimum,
    }


def main() -> None:
    if not INPUT.exists():
        raise FileNotFoundError(INPUT)
    shutil.copyfile(INPUT, SNAPSHOT)
    source_bytes = SNAPSHOT.read_bytes()
    source_hash = hashlib.sha256(source_bytes).hexdigest()
    workbook = load_workbook(SNAPSHOT, data_only=True, read_only=True)
    sheet = workbook[SHEET_NAME]
    values = list(sheet.iter_rows(values_only=True))
    headers = [clean(value) for value in values[0]]
    expected_headers = ["ID", "Nome", "Elemento", "Stelle", "costo", "Colonna1", "tipo di effetto", "condizione", "Effetto", "Note", "DESCRIZIONE"]
    if headers != expected_headers:
        raise ValueError(f"Intestazioni inattese: {headers!r}")

    demons: list[dict[str, object]] = []
    for row_number, values_row in enumerate(values[1:], start=2):
        if not clean(values_row[1]):
            continue
        fields = dict(zip(headers, values_row))
        name = clean(fields["Nome"])
        timing = clean(fields["tipo di effetto"]).upper()
        if timing not in {"A", "E", "P"}:
            raise ValueError(f"Tipo effetto non valido alla riga {row_number}: {timing!r}")
        element = clean(fields["Elemento"])
        if element not in ELEMENT_CODES.values():
            raise ValueError(f"Elemento non valido alla riga {row_number}: {element!r}")
        stars = int(fields["Stelle"])
        if stars not in {1, 2, 3}:
            raise ValueError(f"Stelle non valide alla riga {row_number}: {stars!r}")
        condition = clean(fields["condizione"])
        if condition == "____":
            condition = ""
        effect = clean(fields["Effetto"])
        if not effect:
            raise ValueError(f"Effetto vuoto alla riga {row_number}")
        cost = parse_cost(fields["costo"])
        demons.append({
            "spreadsheetId": int(fields["ID"]),
            "id": slug(name),
            "name": name,
            "element": element,
            "stars": stars,
            "timing": timing,
            "timingRaw": timing,
            "conditionRaw": condition,
            "effectRaw": effect,
            "notesRaw": clean(fields["Note"]),
            "descriptionRaw": clean(fields["DESCRIZIONE"]),
            **cost,
            "source": {
                "kind": "author-supplied-workbook",
                "path": SOURCE_PATH,
                "sheet": SHEET_NAME,
                "row": row_number,
                "locator": f"'{SHEET_NAME}'!A{row_number}:K{row_number}",
                "sha256": source_hash,
            },
            "rawColumns": ["" if value is None else value for value in values_row],
            "issues": [],
        })

    if len(demons) != 60:
        raise ValueError(f"Attese 60 righe Demone, trovate {len(demons)}")
    if len({demon["id"] for demon in demons}) != 60 or len({demon["spreadsheetId"] for demon in demons}) != 60:
        raise ValueError("ID o nomi Demone duplicati")
    if sorted(demon["spreadsheetId"] for demon in demons) != list(range(1, 61)):
        raise ValueError("Gli ID devono coprire 1-60")

    metadata = {
        "id": "author-demons-2026-09-17",
        "version": "author-demons-2026-09-17-v1",
        "kind": "author-supplied-workbook",
        "path": SOURCE_PATH,
        "sha256": source_hash,
        "byteLength": len(source_bytes),
        "sheetName": SHEET_NAME,
        "rowCount": len(demons),
        "hasHeader": True,
        "columnLabels": headers,
        "notice": "Workbook consegnato dall'autore e confermato il 19 settembre 2026. Sostituisce il catalogo Demoni precedente per nomi, elementi, stelle, costi, tipi, condizioni ed effetti.",
    }
    payload = {"metadata": metadata, "demons": demons}
    JSON_OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    ts = f'''/** Generated from {SOURCE_PATH}; run docs/sources/extract_author_demons_2026_09_17.py after an authorized source update. */
export type AuthorDemonElement = 'Acqua' | 'Aria' | 'Etere' | 'Fuoco' | 'Terra';
export type AuthorDemonTiming = 'E' | 'A' | 'P';
export interface AuthorDemonIssue {{ readonly code: string; readonly field: string; readonly message: string }}
export interface AuthorDemon {{
  readonly spreadsheetId: number; readonly id: string; readonly name: string;
  readonly element: AuthorDemonElement; readonly stars: 1 | 2 | 3;
  readonly timing: AuthorDemonTiming; readonly timingRaw: AuthorDemonTiming;
  readonly conditionRaw: string; readonly effectRaw: string; readonly notesRaw: string; readonly descriptionRaw: string;
  readonly costRaw: string; readonly costSourceRaw: string; readonly costTotal: number;
  readonly costElement: AuthorDemonElement | null; readonly costMinimum: number | null;
  readonly source: {{ readonly kind: 'author-supplied-workbook'; readonly path: string; readonly sheet: string; readonly row: number; readonly locator: string; readonly sha256: string }};
  readonly rawColumns: readonly unknown[]; readonly issues: readonly AuthorDemonIssue[];
}}

export const AUTHOR_DEMONS_VERSION = {json.dumps(metadata['version'])};
export const AUTHOR_DEMON_SOURCE = Object.freeze({json.dumps(metadata, ensure_ascii=False, indent=2)} as const);
const sourceRows = {json.dumps(demons, ensure_ascii=False, indent=2)} as AuthorDemon[];
export const AUTHOR_DEMONS: readonly AuthorDemon[] = Object.freeze(sourceRows.map(row => Object.freeze({{
  ...row,
  source: Object.freeze(row.source),
  rawColumns: Object.freeze(row.rawColumns),
  issues: Object.freeze(row.issues),
}})));
'''
    TS_OUTPUT.write_text(ts, encoding="utf-8")
    print(json.dumps({"source": SOURCE_PATH, "sha256": source_hash, "bytes": len(source_bytes), "rows": len(demons)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
