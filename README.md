# DepotKlar

Unabhängiger Förder-Optimierer für das neue **Altersvorsorgedepot (AVRG, ab 1.1.2027)**.

## Features

| Modul | Beschreibung |
|---|---|
| **Förder-Rechner** | Grundzulage, Kinderzulage, Steuerersparnis, Kapitalprojektion mit Balkendiagramm |
| **Riester-Wechsel** | 3-Szenarien-Vergleich (Halten / Stilllegen / AVD-Wechsel) mit konkreter Empfehlung |
| **Kosten-Falle** | Euro-Vergleich aller Anbietertypen über die Laufzeit inkl. Liniendiagramm |
| **Selbstständige** | Förderberechtigungs-Check + Schritt-für-Schritt Zulage-Anleitung |

## Gesetzliche Grundlage

- **AVRG** — Altersvorsorgereformgesetz, Bundestag 27.3.2026 (BGBl. 2026)
- **Förderlogik**: 50 Ct/€ bis 360 €, 25 Ct/€ bis 1.800 € → max. 540 €/Jahr Grundzulage
- **Start**: 1. Januar 2027
- **Selbstständige**: erstmals förderberechtigt (§15 + §18 EStG + Versorgungswerke)

## Setup

```bash
npm install
npm run dev        # Entwicklungsserver: http://localhost:5173
npm run build      # Produktions-Build → dist/
npm run preview    # Build vorschauen
```

## Technologie-Stack

- **React 18** + Vite
- **Chart.js 4** (via CDN) für Balken- und Liniendiagramme
- **DM Serif Display** + **DM Sans** (Google Fonts)
- Keine weiteren Abhängigkeiten — bewusst schlank

## Projektstruktur

```
src/
├── App.jsx                    # Root: Tab-Navigation + Layout
├── main.jsx                   # Entry point
├── styles.css                 # Design System (CSS Variables)
├── utils.js                   # Berechnungslogik (rein funktional)
└── components/
    ├── SliderRow.jsx           # Wiederverwendbarer Regler
    ├── FoerderRechner.jsx      # Tab 1: AVD-Förderrechner
    ├── RiesterWechsel.jsx      # Tab 2: Riester-Wechsel-Entscheider
    ├── KostenFalle.jsx         # Tab 3: Kostenvergleich
    └── Selbststaendige.jsx     # Tab 4: Selbstständigen-Guide
```

## Rechtlicher Hinweis

Kein Anlageprodukt, keine Finanzberatung. Alle Angaben ohne Gewähr.
Berechnungen basieren auf AVRG (BGBl. 2026). Renditeprognosen sind nicht garantiert.
