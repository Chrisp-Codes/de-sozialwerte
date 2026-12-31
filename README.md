# de-sozialwerte

![Format](https://img.shields.io/badge/format-JSON-blue)
![Release](https://img.shields.io/github/v/release/Chrisp-Codes/de-sozialwerte)
![Validation](https://img.shields.io/github/actions/workflow/status/Chrisp-Codes/de-sozialwerte/validate.yml?label=validation)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
[![English](https://img.shields.io/badge/README-English-informational?style=flat-square)](README_en.md)

## Ziel

Deutsche Sozial- und Steuerkennzahlen werden von verschiedenen Behörden veröffentlicht und müssen regelmäßig aktualisiert werden.

Dieses Repository stellt ausgewählte Kennzahlen zentral und maschinenlesbar bereit: versioniert, quellenbelegt und per einfachem HTTP-Request abrufbar.

Zielgruppe sind unter anderem Entwickler von HR-Tools, Lohnbuchhaltungssoftware, Reisekostenabrechnungen und weiteren betriebswirtschaftlichen Anwendungen.

## Enthaltene Werte

- **Sachbezugswerte:** Frühstück, Mittagessen, Abendessen und Vollverpflegung (täglich und monatlich)
- **Verpflegungspauschalen Inland:** 24 Stunden, mehr als 8 Stunden sowie An- und Abreisetage bei mehrtägigen Reisen mit Übernachtung
- **Mindestlohn:** Brutto-Stundenlohn
- **Minijobgrenze:** Monatliche und jährliche Verdienstgrenze

## Aufbau

```text
data/
├── 2024.json
├── 2025.json
├── 2026.json
├── 2027.json
└── latest.json   → Werte des laufenden Kalenderjahres
schema/
└── values.schema.json
```

Jede Datendatei enthält die Werte eines Kalenderjahres, das Datum der letzten Aktualisierung sowie Quellenangaben im `meta.sources`-Objekt.

Alle Datendateien werden automatisch gegen das gemeinsame JSON-Schema validiert.

## Nutzung

### Aktuelle Werte

Der Endpunkt `latest.json` liefert die Werte des laufenden Kalenderjahres.

**JavaScript:**

```javascript
const res = await fetch(
  'https://Chrisp-Codes.github.io/de-sozialwerte/data/latest.json'
);

if (!res.ok) {
  throw new Error(`HTTP-Fehler: ${res.status}`);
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

### Bestimmtes Kalenderjahr abrufen

Historische und aktuelle Jahreswerte können direkt über die jeweilige Jahresdatei abgerufen werden.

```text
https://Chrisp-Codes.github.io/de-sozialwerte/data/2027.json
```

### Auf eine bestimmte Version pinnen

Für Produktivsysteme, die reproduzierbare Datenstände benötigen, wird die Verwendung eines festen Git-Tags empfohlen.

```javascript
const res = await fetch(
  'https://cdn.jsdelivr.net/gh/Chrisp-Codes/de-sozialwerte@v2027.0/data/2027.json'
);

const data = await res.json();
```

Im Gegensatz zu `latest.json` wird bei einem versionierten Abruf nicht automatisch auf neue Jahreswerte umgestellt.

Kein Auth, kein SDK, kein Account. Ein einziger GET-Request genügt.

## Stabilität und Versionierung

Bestehende Feldnamen gelten als stabile API-Oberfläche.

Änderungen an bestehenden Feldnamen erfolgen ausschließlich mit einem Major-Version-Bump. Neue Felder können rückwärtskompatibel ergänzt werden.

Historische Jahresdatensätze bleiben verfügbar und können bei festgestellten Fehlern korrigiert werden. Für reproduzierbare Datenstände empfiehlt sich daher die Verwendung eines festen Releases.

Weitere Informationen zum Versionsschema findest du in [CONTRIBUTING.md](CONTRIBUTING.md).

Alle Änderungen werden im [Changelog](CHANGELOG.md) dokumentiert.

## Quellen

- **Sachbezugswerte:** [§ 2 SvEV](https://www.gesetze-im-internet.de/svev/__2.html) und die jährlichen Änderungsverordnungen im Bundesgesetzblatt
- **Verpflegungspauschalen Inland:** [§ 9 Abs. 4a EStG](https://www.gesetze-im-internet.de/estg/__9.html)
- **Mindestlohn:** [Mindestlohngesetz (MiLoG)](https://www.gesetze-im-internet.de/milog/) und die jeweils geltende Mindestlohnanpassungsverordnung
- **Minijobgrenze:** [§ 8 Abs. 1a SGB IV](https://www.gesetze-im-internet.de/sgb_4/__8.html) und die amtlichen Bekanntmachungen im Bundesanzeiger

Die konkreten jahresbezogenen Fundstellen sind in den jeweiligen JSON-Dateien hinterlegt.

## Mitmachen

Neue Jahreswerte, Korrekturen und Erweiterungsvorschläge sind willkommen.

Bitte beachte vor dem Erstellen eines Pull Requests die Hinweise in [CONTRIBUTING.md](CONTRIBUTING.md).

Jede Datenänderung muss durch eine nachvollziehbare Quellenangabe im `meta.sources`-Objekt belegt sein.

## Geplant

- Erweiterung um Beitragsbemessungsgrenzen (KV, RV, AV)
- Erweiterung um Verpflegungspauschalen Ausland
- Optional: Schlanker API-Wrapper auf Basis der JSON-Daten

## Haftungsausschluss

Die Werte in diesem Repository werden sorgfältig gepflegt und mit Quellenangaben belegt. Es wird jedoch keine Gewähr für Richtigkeit, Vollständigkeit oder Aktualität übernommen.

Dieses Repository stellt keine Rechts- oder Steuerberatung dar. Maßgeblich sind stets die geltenden gesetzlichen Regelungen und amtlichen Veröffentlichungen.

Die Nutzung erfolgt auf eigenes Risiko.

## Lizenz

[MIT License](LICENSE) - freie Nutzung, Veränderung und Weitergabe erlaubt.
