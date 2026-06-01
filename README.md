# Geburtstagsseite für Klaudia ♥

Eine moderne, animierte Überraschungs-Webseite zum Geburtstag – mit pinkem Touch,
schwebenden Herzen, einem bewegten Bild-Karussell und einem polnischen Kosenamen-Flair
(*Kochanie*, *Sto lat*, *Kocham Cię*).

## Dateien

| Datei | Zweck |
|-------|-------|
| `index.html` | Inhalt & Struktur der Seite |
| `styles.css` | Design, Farben & Animationen |
| `script.js` | Karussell, Scroll-Effekte, Konfetti & Herzen |

## Seite öffnen

Doppelklick auf `index.html` – sie öffnet sich direkt im Browser.
Für die beste Erfahrung (z. B. Schriften & Animationen) einfach modernen Browser nutzen
(Chrome, Edge, Firefox, Safari).

## Fotos

Deine 6 Fotos liegen bereits im Ordner `bilder/` (umbenannt zu `klaudia-1.jpeg`
bis `klaudia-6.jpeg`) und sind schon in die Seite eingebaut:

- **Header-Karussell**: alle 6 Bilder laufen automatisch durch
- **Galerie**: alle 6 Bilder im Mosaik-Layout

### Fotos austauschen oder weitere hinzufügen

Lege neue Fotos einfach in den Ordner `bilder/` und passe in `index.html` den
`src`-Pfad an. So sehen die Einträge aus:

```html
<!-- Im Karussell -->
<figure class="slide" data-photo="1">
    <img src="bilder/klaudia-1.jpeg" alt="Klaudia – Erinnerung 1" loading="lazy" />
</figure>

<!-- In der Galerie -->
<div class="gallery-item tall reveal zoom-in">
    <img src="bilder/klaudia-1.jpeg" alt="Gemeinsamer Moment 1" loading="lazy" />
</div>
```

> Tipp: Die Klassen `tall` (hoch) und `wide` (breit) an den Galerie-Kacheln bestimmen
> die Größe – so entsteht das schöne Mosaik-Layout. Du kannst sie beliebig vergeben.

<details>
<summary>So sahen die ursprünglichen Platzhalter aus (nur als Referenz)</summary>

### 1. Bilder im Header-Karussell

Lege deine Fotos am besten in einen Ordner `bilder/` neben die HTML-Datei.
Suche in `index.html` nach den Platzhaltern im `<div class="carousel-track">` und ersetze
jeweils diesen Block:

```html
<figure class="slide" data-photo="1">
    <div class="ph"><span>📷</span><p>Foto 1 hier einfügen</p></div>
</figure>
```

durch:

```html
<figure class="slide" data-photo="1">
    <img src="bilder/klaudia-1.jpg" alt="Schönes Erinnerungsfoto" />
</figure>
```

### 2. Bilder in der Galerie

Suche nach `<div class="gallery-item ...">` und ersetze den inneren Platzhalter:

```html
<div class="gallery-item tall reveal">
    <div class="ph"><span>📷</span><p>Foto</p></div>
</div>
```

durch:

```html
<div class="gallery-item tall reveal">
    <img src="bilder/momente-1.jpg" alt="Gemeinsamer Moment" />
</div>
```

> Tipp: Die Klassen `tall` (hoch) und `wide` (breit) bestimmen die Größe der Kachel
> – so entsteht das schöne Mosaik-Layout. Du kannst sie beliebig vergeben.

</details>

## Texte anpassen

Alle liebevollen Worte stehen direkt in `index.html` und sind leicht zu finden:

- **Begrüßung / Titel**: Abschnitt `<section class="hero">`
- **Worte für dich** (3 Karten): Abschnitt `id="worte"`
- **Gründe, warum ich dich liebe**: Abschnitt `id="gruende"`
- **Mein Wunsch**: Abschnitt `id="wunsch"`

Einfach den Text zwischen den Tags überschreiben – fertig.

## Farben ändern (optional)

Alle Pink-Töne sind oben in `styles.css` im `:root`-Block als Variablen definiert,
z. B. `--pink-500`. Dort eine Farbe ändern reicht, um den ganzen Look anzupassen.

## Polnischer Touch

Bereits eingebaut: *Wszystkiego najlepszego, Kochanie* (Alles Gute, Liebling),
*Sto lat* (Glückwunsch-Tradition) und *Kocham Cię* (Ich liebe dich).

Viel Freude beim Verschenken! 💕
