
# CraftMarket

Ein Minecraft-Marktplatz mit öffentlichem Shop, Warenkorb, Admin-Portal und Mitarbeiter-Portal.

## Funktionen

- Öffentlicher Produktshop
- Produktsuche und Kategorien
- Preise in Money oder Euro
- Warenkorb
- Bestellungen mit Vorname und Minecraft-Name
- Automatische Bestellnummern
- Admin-Portal unter `/admin`
- Mitarbeiter-Portal unter `/mitarbeiter`
- Produkte erstellen, bearbeiten und löschen
- Bestellungen ansehen und bearbeiten
- Statusverlauf und interne Notizen

## Voraussetzungen

- Node.js
- Ein Supabase-Konto
- Ein Hosting-Anbieter wie Netlify

## Installation

### 1. Projekt installieren

Im Projektordner das Terminal öffnen:

```bash
npm install
```

### 2. Supabase einrichten

1. Erstelle ein neues Projekt bei Supabase.
2. Öffne den SQL Editor.
3. Kopiere den Inhalt von `supabase/schema.sql` hinein.
4. Führe das SQL aus.
5. Öffne Project Settings und anschließend API.
6. Kopiere die Project URL und den anon/public Key.

### 3. Zugangsdaten eintragen

Erstelle im Hauptordner eine Datei namens `.env`.

Trage dort Folgendes ein:

```env
VITE_SUPABASE_URL=DEINE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY=DEIN_ANON_KEY
```

### 4. Admin erstellen

1. Öffne in Supabase Authentication → Users.
2. Erstelle einen Benutzer mit deiner E-Mail-Adresse und einem Passwort.
3. Kopiere die UUID des Benutzers.
4. Öffne den SQL Editor.
5. Führe dieses SQL aus und ersetze die UUID:

```sql
insert into public.profiles (id, role, display_name)
values (
  'DEINE-USER-UUID',
  'admin',
  'Administrator'
);
```

Danach kannst du dich unter `/admin` anmelden.

### 5. Mitarbeiter hinzufügen

Erstelle den Mitarbeiter zuerst unter Authentication → Users.

Füge anschließend sein Profil ein:

```sql
insert into public.profiles (id, role, display_name)
values (
  'MITARBEITER-UUID',
  'employee',
  'Mitarbeitername'
);
```

### 6. Lokal starten

```bash
npm run dev
```

Die Website ist dann normalerweise unter http://localhost:5173 erreichbar.

### 7. Für die Veröffentlichung bauen

```bash
npm run build
```

Die fertige Website befindet sich anschließend im Ordner `dist`.

## Hosting

Du kannst den Inhalt des `dist`-Ordners beispielsweise bei Netlify veröffentlichen.

Wichtig: Hinterlege dort ebenfalls die beiden Umgebungsvariablen:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Die Datei `public/_redirects` sorgt dafür, dass die Unterseiten `/admin` und `/mitarbeiter` beim direkten Aufruf funktionieren.

## Wichtige Hinweise

- Der Shop verarbeitet Bestellungen, aber keine automatischen Zahlungen.
- Euro-Bestellungen sind zunächst Bestellanfragen.
- Der Minecraft-Name wird bei der Bestellung nicht automatisch im Spiel überprüft.
- Der Supabase-Service-Role-Key gehört niemals in den Website-Code.
- Der Admin-Zugang sollte nur an vertrauenswürdige Personen weitergegeben werden.
