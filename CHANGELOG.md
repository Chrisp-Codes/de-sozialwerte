# Changelog

## 2026 (gültig ab 01.01.2026)

| Wert | 2025 | 2026 | Quelle |
|------|------|------|--------|
| Sachbezug Frühstück täglich | 2,30 € | 2,37 € | SvEV 2026, 16. ÄndVO |
| Sachbezug Mittagessen täglich | 4,40 € | 4,57 € | SvEV 2026, 16. ÄndVO |
| Sachbezug Abendessen täglich | 4,40 € | 4,57 € | SvEV 2026, 16. ÄndVO |
| Sachbezug Vollverpflegung täglich | 11,10 € | 11,51 € | SvEV 2026, 16. ÄndVO |
| Sachbezug Vollverpflegung monatlich | 333,00 € | 345,00 € | SvEV 2026, 16. ÄndVO |
| Verpflegungspauschale Inland voller Tag | 28,00 € | 28,00 € | unverändert |
| Mindestlohn Stunde | 12,82 € | 13,90 € | MiLoG §1, 5. MiLoV |
| Minijobgrenze monatlich | 556,00 € | 603,00 € | § 8 Abs. 1 Nr. 1 SGB IV |
| Minijobgrenze jährlich | 6.672,00 € | 7.236,00 € | § 8 Abs. 1 Nr. 1 SGB IV |

---

## 2025 (gültig ab 01.01.2025)

| Wert | 2024 | 2025 | Quelle |
|------|------|------|--------|
| Sachbezug Frühstück täglich | 2,17 € | 2,30 € | SvEV 2025, 15. ÄndVO |
| Sachbezug Mittagessen täglich | 4,13 € | 4,40 € | SvEV 2025, 15. ÄndVO |
| Sachbezug Vollverpflegung monatlich | 312,90 € | 333,00 € | SvEV 2025, 15. ÄndVO |
| Mindestlohn Stunde | 12,41 € | 12,82 € | MiLoG §1 |
| Minijobgrenze monatlich | 538,00 € | 556,00 € | § 8 Abs. 1 Nr. 1 SGB IV |

---

## 2024 (gültig ab 01.01.2024)

Initiale Befüllung des Repos.

## Korrekturen 2026 - 2026-12-31

### Fixed

- Sachbezugswert Frühstück monatlich: 71,10 € auf 71,00 € korrigiert.
- Sachbezugswert Mittagessen monatlich: 137,10 € auf 137,00 € korrigiert.
- Sachbezugswert Abendessen monatlich: 137,10 € auf 137,00 € korrigiert.
- Sachbezugswert Vollverpflegung täglich: 11,51 € auf 11,50 € korrigiert.
- Quellenangaben präzisiert.
- `latest.json` mit den korrigierten Jahreswerten synchronisiert.

### Compatibility

- Keine Änderungen am JSON-Schema.
- Vollständig abwärtskompatibel.

## [2027.0] - 2027-01-01

### Added

- Jahresdatensatz `data/2027.json`.

### Changed

- Sachbezugswerte für Verpflegung aktualisiert.
- Mindestlohn von 13,90 € auf 14,60 € erhöht.
- Monatliche Minijobgrenze von 603 € auf 633 € erhöht.
- Jährliche Minijobgrenze von 7.236 € auf 7.596 € erhöht.
- `latest.json` auf 2027 aktualisiert.

### Unchanged

- Verpflegungspauschalen Inland: 14 € und 28 €.
- JSON-Schema und bestehende API-Feldnamen.
