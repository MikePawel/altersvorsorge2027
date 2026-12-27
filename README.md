# Altersvorsorge 2027 – Förderrechner

Statische Next.js-Website. Sie rechnet die neue private Altersvorsorge in Deutschland ab 2027: Zulagen, Günstigerprüfung, Kapital zum Auszahlungsbeginn und die Auszahlungswege.

Die Seite braucht keinen Server und keine Datenbank. Alle Eingaben bleiben im Browser.

## Lokal starten

```bash
npm install
npm run dev
```

Dann [http://localhost:3000](http://localhost:3000) öffnen.

## Statisch bauen

```bash
npm run build
```

Dabei entsteht der Ordner `out/` mit HTML, CSS und JavaScript.

## Kostenlos auf GitHub und Vercel

1. Repository auf GitHub anlegen und diesen Ordner pushen.
2. Auf [vercel.com](https://vercel.com) mit GitHub anmelden.
3. Das Repository importieren. Framework: Next.js. Build Command: `npm run build`.
4. Deploy. Für eine rein statische Seite reicht der kostenlose Hobby-Plan.

Alternativ kannst du den Ordner `out/` auf GitHub Pages legen. Dann in `next.config.ts` bei Bedarf `basePath` und `assetPrefix` auf den Repository-Namen setzen.

## Hinweis

Der Rechner ist eine Orientierungshilfe. Er ersetzt keine Steuerberatung. Der Einkommensteuertarif folgt der 2026 geltenden Fassung von § 32a EStG, weil die Steuerreform 2027 zum Jahresende 2026 nicht beschlossen war.
