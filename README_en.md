# de-sozialwerte

![Format](https://img.shields.io/badge/format-JSON-blue)
![Release](https://img.shields.io/github/v/release/Chrisp-Codes/de-sozialwerte)
![Validation](https://img.shields.io/github/actions/workflow/status/Chrisp-Codes/de-sozialwerte/validate.yml?label=validation)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
[![Deutsch](https://img.shields.io/badge/README-Deutsch-informational?style=flat-square)](README.md)

## Purpose

German social security and tax reference values are published by various government authorities and must be updated regularly.

This repository provides selected reference values through a centralized, machine-readable data source: versioned, backed by official sources, and accessible via a simple HTTP request.

It is intended for developers of HR tools, payroll software, travel expense management systems, and other business applications.

## Included Values

- **Sachbezugswerte (non-cash benefit values):** Breakfast, lunch, dinner, and full board (daily and monthly)
- **Verpflegungspauschalen (domestic meal allowances):** 24 hours, more than 8 hours, and arrival and departure days of overnight business trips
- **Mindestlohn (statutory minimum wage):** Gross hourly rate
- **Minijob threshold:** Monthly and annual earnings limits

## Structure

```text
data/
├── 2024.json
├── 2025.json
├── 2026.json
├── 2027.json
└── latest.json   → values for the current calendar year
schema/
└── values.schema.json
```

Each data file contains the values for a calendar year, the date of the last update, and source references in the `meta.sources` object.

All data files are automatically validated against the shared JSON schema.

## Usage

### Current Values

The `latest.json` endpoint provides the values for the current calendar year.

**JavaScript:**

```javascript
const res = await fetch(
  'https://Chrisp-Codes.github.io/de-sozialwerte/data/latest.json'
);

if (!res.ok) {
  throw new Error(`HTTP error: ${res.status}`);
}

const data = await res.json();

data.sachbezugswerte.mittagessen.taeglich   // 4.70
data.minijob.verdienstgrenze_monat          // 633
data.mindestlohn.brutto_stunde              // 14.60
```

**Python:**

```python
import requests

response = requests.get(
    'https://Chrisp-Codes.github.io/de-sozialwerte/data/latest.json',
    timeout=10
)

response.raise_for_status()
data = response.json()

data['sachbezugswerte']['mittagessen']['taeglich']  # 4.70
data['minijob']['verdienstgrenze_monat']           # 633
data['mindestlohn']['brutto_stunde']                # 14.60
```

### Retrieve a Specific Calendar Year

Historical and current annual values can be accessed directly through the corresponding year-specific JSON file.

```text
https://Chrisp-Codes.github.io/de-sozialwerte/data/2027.json
```

### Pin to a Specific Version

For production systems that require reproducible data, pinning requests to a specific Git tag is recommended.

```javascript
const res = await fetch(
  'https://cdn.jsdelivr.net/gh/Chrisp-Codes/de-sozialwerte@v2027.0/data/2027.json'
);

const data = await res.json();
```

Unlike `latest.json`, a versioned request does not automatically switch to new annual values.

No authentication, no SDK, no account. A single GET request is sufficient.

## Stability and Versioning

Existing field names are considered a stable API surface.

Changes to existing field names require a major version bump. New fields may be added in a backward-compatible manner.

Historical annual datasets remain available and may be corrected if errors are identified. For reproducible data, using a specific release is therefore recommended.

For more information about the versioning policy, see [CONTRIBUTING_en.md](CONTRIBUTING_en.md).

All changes are documented in the [Changelog](CHANGELOG.md).

## Sources

- **Non-cash benefit values:** [Section 2 SvEV](https://www.gesetze-im-internet.de/svev/__2.html) and annual amendments published in the German Federal Law Gazette (Bundesgesetzblatt)
- **Domestic meal allowances:** [Section 9 (4a) EStG](https://www.gesetze-im-internet.de/estg/__9.html)
- **Statutory minimum wage:** [German Minimum Wage Act (MiLoG)](https://www.gesetze-im-internet.de/milog/) and the applicable minimum wage adjustment regulation
- **Minijob threshold:** [Section 8 (1a) SGB IV](https://www.gesetze-im-internet.de/sgb_4/__8.html) and official announcements in the German Federal Gazette (Bundesanzeiger)

Specific year-related legal references are included in the corresponding JSON files.

## Contributing

New annual values, corrections, and suggestions for additional data are welcome.

Please read [CONTRIBUTING_en.md](CONTRIBUTING_en.md) before opening a pull request.

Every data change must include a verifiable source reference in the `meta.sources` object.

## Planned

- Add Beitragsbemessungsgrenzen (contribution assessment ceilings for health, pension, and unemployment insurance)
- Add international meal allowances (Verpflegungspauschalen Ausland)
- Optional: lightweight API wrapper on top of the JSON data

## Disclaimer

The values in this repository are maintained carefully and backed by source references. However, no warranty is given for accuracy, completeness, or timeliness.

This repository does not constitute legal or tax advice. Applicable legislation and official government publications always take precedence.

Use at your own risk.

## License

[MIT License](LICENSE) - free to use, modify, and distribute, including commercially.
