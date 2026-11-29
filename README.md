# ScapeIntel

Een opnieuw opgebouwde Grand Exchange-zoeker voor Old School RuneScape en RuneScape 3. De zoekpagina toont instant buy- en sell-prijzen, item-ID en high alchemy-waarde wanneer deze beschikbaar zijn. Klik op een item voor de prijshistorie van de afgelopen week; dit zijn op handelsvolume gewogen daggemiddelden in UTC, geen gegarandeerde aanbiedingen. De huidige dag kan onvolledig zijn.

## Gebruiken en publiceren

De website bestaat uit statische bestanden en heeft geen buildstap. Start lokaal bijvoorbeeld `python3 -m http.server 8000` en open `http://localhost:8000`. Koppel voor publicatie de repository aan Netlify; laat het buildcommando leeg en gebruik de hoofdmap (`.`) als publish directory. Controleer de nieuwe versie eerst op een aparte Netlify-site voordat je de bestaande site vervangt.

De item- en prijsgegevens komen van de RuneScape Wiki API: `/api/v1/osrs` voor OSRS en `/api/v2/rs` voor RS3. Dit zijn dezelfde endpoints als in de aangeleverde originele pagina. Prijzen worden door de bron aangeleverd en kunnen ontbreken of verouderd zijn; ze zijn geen garantie voor een transactie. ScapeIntel is niet verbonden aan Jagex.

Met Node.js beschikbaar kun je `npm test` uitvoeren.
Grand Exchange itemprijzen voor RuneScape 3 en Old School RuneScape.

## Preview
https://yt-trekz.github.io/ScapeIntel/

<img width="747" height="823" alt="image" src="https://github.com/user-attachments/assets/f08228ff-18b4-4ac9-a23b-0f67d46536a6" />
<img width="1042" height="1772" alt="image" src="https://github.com/user-attachments/assets/5af293f6-a393-4435-851e-ddc92987f852" />

