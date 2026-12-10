# ELDORIA — prototyp 0.1.0

Prvá mobilná 3D RPG ukážka vytvorená pomocou Three.js.

## Obsah prototypu
- 3D fantasy lúka, les, vzdialený hrad a hráčska postava
- Kamera z tretej osoby; potiahnutím prsta/ myšou sa otáča pohľad
- Mobilný joystick a tlačidlá na skok, magický výboj a stavanie
- Klávesnica: WASD/šípky, medzerník, J, B, I
- Zbieranie magických kryštálov, dreva a kameňa
- Inventár, jednoduchý prístrešok a cyklus dňa a noci
- Ukladanie postupu do localStorage daného prehliadača/zariadenia

## Spustenie
Projekt používa Three.js z CDN, preto je potrebné internetové pripojenie.
Na GitHube otvor repozitár → Add file → Upload files a nahraj `index.html`, `style.css`, `game.js` a `README.md` do koreňa repozitára. Potom otvor Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.

Po publikovaní otvor adresu GitHub Pages. Prvé načítanie potrebuje internetové pripojenie.

## Poznámky a obmedzenia
- Toto je prvý hrateľný prototyp, nie hotová plnohodnotná hra.
- Postava a prostredie sú zatiaľ tvorené jednoduchými 3D tvarmi; vlastné detailné modely a animácie ešte nie sú hotové.
- Súboj je zatiaľ iba vizuálny magický výboj bez nepriateľov a systému poškodenia.
- Ukladanie je lokálne v prehliadači; medzi rôznymi zariadeniami sa automaticky nesynchronizuje.
- Stavba je zatiaľ jeden jednoduchý prístrešok.
- Pri väčšom svete bude potrebné ďalšie optimalizovanie výkonu mobilov.

## Verzia
0.1.0 — prvý prototyp.
