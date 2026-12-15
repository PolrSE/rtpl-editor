# rtpl-editor

Eget verktyg för Jeeves rapportmallar (tabellen `rtpl`), som ersättning för den inbyggda mallhanteraren.

Förlustfri parser och serializer i TypeScript, plus en fristående webbeditor i en enda HTML-fil.

> **Ansvarsfriskrivning.** Använd på egen risk. rtpl-editor är inte ett officiellt Jeeves-verktyg, och det lämnas ingen garanti för att en ändrad mall fungerar. Ta en kopia av originalet och prova den ändrade mallen i en testmiljö innan den används i produktion. Se även [LICENSE](LICENSE).

Verktyget är inte en produkt från eller kopplat till Jeeves. Formatet är beskrivet utifrån hur mallarna ser ut och hur Jeeves egen mallhanterare läser dem, se [docs/rtpl-format.md](docs/rtpl-format.md). Ta alltid en kopia av mallen innan du sparar en ändring i databasen.

## Webbeditorn

Öppna [`web/rtpl-editor.html`](web/rtpl-editor.html) direkt i webbläsaren. Det är en fristående fil utan server och utan beroenden. Ingen mall lämnar datorn.

Startskärmen har två exempelmallar att prova på, en faktura (version 26, med överlagrat sidhuvud) och en plocklista (version 23). De är påhittade och innehåller inga kunddata. Klicka på **rtpl-editor** uppe till vänster för att komma tillbaka till startskärmen; den öppna mallen ligger kvar, och **Tillbaka till mallen** eller `Esc` tar dig dit igen.

**Bibliotek med överlagrade mallar.** Lägger du till en överlagring med namn, t.ex. ett sidhuvud, sparas den i webbläsarens bibliotek. Nästa gång du öppnar en rapportmall som pekar på samma namn i sin överlagringslista visas den bakom automatiskt. Namnen jämförs utan skiftläge, som i databasen. Ändringar i överlagringen följer med till biblioteket. Startskärmen listar biblioteket; där kan du öppna, visa bakom, ta bort, exportera till en JSON-fil och importera från JSON eller `.rtpl`-filer. Biblioteket finns bara i den egna webbläsaren.

Bilder (BMP-fält) ritas som en skuggad ruta med filnamnet. Själva bilden läses inte. Om längden är mindre än 20 går rutan ut till fönstrets kant, eftersom bildens storlek inte står i mallen.

Ligger ramar och fönster på varandra markerar ett klick det minsta objektet under muspekaren, fält före fönster före ramar. Klicka igen på samma ställe för att gå vidare till nästa objekt under, till exempel ramen bakom. Högerklicksmenyn listar också allt som ligger där.

Fliken **Varningar** listar objekt som går utanför sidan, sticker ut ur sin ram eller sitt fönster, eller finns två gånger, fält som överlappar varandra i samma fönster och fast text som är bredare än sitt fält (mätt i webbläsaren, så det är en uppskattning). Fält i olika fönster jämförs inte, eftersom skrollfönster ofta ligger på samma plats. En överlappning som ser avsiktlig ut, en tom ruta med ram runt texten eller en skugga (samma text förskjuten högst 3 pt), visas bara som en grå upplysning sist i listan och räknas inte. Klicka på en varning för att markera objektet och scrolla dit; under texten står var det ligger. Knapparna under varningen föreslår en åtgärd: flytta in på sidan, krymp till sidan, gör osynlig, flytta in i föräldern, förstora ramen eller fönstret, gör fältet lika brett som texten, eller ta bort dubbletten. Allt går att ångra med Ctrl+Z.

1. Klistra in kolumnen `template` ur `rtpl`, eller dra in en `.rtpl`-fil.
2. Mallen ritas i skala, i punkter. Klicka i ytan eller i trädet för att markera.
3. Dra för att flytta. Ramar och fönster flyttar med sitt innehåll. Handtaget nere till höger ändrar storlek.
   - `←↑→↓` flyttar 1 pt, med `Shift` 10 pt.
   - `Ctrl+Z`/`Ctrl+Y` ångrar och gör om.
   - `Ctrl+D` duplicerar och `Delete` tar bort.
   - Flera objekt markerar du med `Ctrl`-klick (i ytan eller trädet), genom att dra en ruta på tom yta eller med `Ctrl+A` (alla av samma slag i samma fönster eller ram). Rutan väljer fält i första hand, annars fönster, annars ramar.
   - Med flera markerade justerar och fördelar du med knapparna i verktygsraden, mot det först markerade objektet (tjockare ram). Samma bredd, höjd och storlek finns i egenskapspanelen. Flytta och ta bort gäller alla markerade.
4. Strukturträdet är hopfällt från början och visar bara ramarna. Klickar du på ett objekt, i trädet eller på sidan, fälls vägen dit ut. Pilen framför en ram eller ett fönster fäller ut och ihop utan att markera, och **Fäll ihop** stänger allt. Håll muspekaren över ikonen för att se vad objektet är. Trädet döljer osynliga fönster och fält, fälten i osynliga fönster och NoName-fälten. Kryssa i **Visa gömda** för att se dem; siffran visar hur många som är dolda. NoName-fält är platshållare som Jeeves lägger in, ett per tabell i fönstrets nod med längden 0, och de skrivs inte ut. Osynliga fönster och fält och NoName-fälten döljs också på sidan, och osynliga fönster tar ingen plats när ramarna dras isär. **Visa gömda** i trädet och **Gömda objekt** i Visa-menyn är samma inställning. Ett datafälts termnamn klipps vid fältets bredd; håll muspekaren över fältet för hela namnet, tabellen och längden.
5. Egenskapspanelen använder hjälpens begrepp: Längd, Undertryck vid noll, Klipp text, Skrolltyp, Offset och så vidare. Klicka på **(?)** vid en egenskap för en förklaring. Ändrade värden markeras. Värden som Jeeves sätter själv, eller vars betydelse inte är helt verifierad, ligger under **Avancerat**.
6. Hämta ut mallen igen under **Spara**, på något av tre sätt:
   - **Kopiera mall**.
   - **Ladda ner**.
   - **SQL…**: en `UPDATE` i en transaktion som slutar med `ROLLBACK` tills du själv byter till `COMMIT`.

### Tre lägen

- **Design** (`Alt+1`): redigera på sidan.
- **Förhandsvisning** (`Alt+2`): ungefär som utskriften, skrivskyddad.
- **Kod** (`Alt+3`): mallens rtpl-text, originalet som det öppnades till vänster och det som sparas till höger, rad mot rad. Ändrade rader är gula, och de värden som skiljer inom raden är markerade rött och grönt. **Bara ändringar** visar bara de ändrade raderna med två rader runt, och `N` eller **Nästa ändring** hoppar mellan dem. Koden är skrivskyddad; `Ctrl+Z`/`Ctrl+Y` fungerar och `Esc` går tillbaka till design.

### Arbeta snabbt

Sidopanelerna kan göras bredare eller smalare genom att dra i kanten. Dubbelklick på kanten återställer bredden.


Tryck `?` i editorn för hela listan med kortkommandon.

- **Panorera:** håll mellanslag och dra, eller dra med mittenknappen.
- **Zooma:** `Ctrl` + mushjul zoomar mot markören. `Ctrl+0` anpassar sidan (eller ramen i fokusläget), `Ctrl+1` ger 100 %.
- **Smarta guider:** objekt fäster mot kanter och mittlinjer på andra objekt i samma ram, och avståndet till närmaste granne visas. Håll `Ctrl` under draget för att dra fritt. Guiderna stängs av under **Visa**.
- **Shift+dra** låser riktningen, **Alt+dra** drar ut en kopia. Position och förflyttning visas medan du drar.
- **Kopiera och klistra in** (`Ctrl+C`, `Ctrl+X`, `Ctrl+V`) fungerar även mellan mallar och mellan flikar. Fält klistras in i det markerade fönstret, fönster i ramen. Fält räknas om mellan version 26 och äldre versioner.
- **Högerklick** ger en meny för det markerade. **Lägg överst och underst** (`Ctrl+Shift+↑/↓`) ändrar ordningen i mallen, och för skrollfönster är det också utskriftsordningen.
- **Linjaler** visar koordinater i pt, med det markerade och muspekaren utmärkta. I fokusläget utgår de från ramens hörn.
- `Tab` och `Shift+Tab` stegar mellan objekt på samma nivå, och `F2` eller `Enter` går till namnfältet.

### Styra editorn med en AI-agent eller ett skript

Editorn går att styra exakt utan mus, till exempel av Claude i Chrome eller ett eget skript i konsolen. Det är säkrare än att klicka och dra, eftersom koordinater och värden sätts exakt.

- **Tillgängliga namn:** varje objekt i ytan har ett namn med typ, term, position och id, till exempel *Fält ftgnamn, x 317 y 105, 180 × 12 pt (field:0.6.0)*. Alla fält i egenskapspanelen har etiketter.
- **API:** `window.rtplEditor`. `rtplEditor.help()` ger en kort översikt (under 1 000 tecken) med arbetsgång och vilka anrop som bara läser och vilka som ändrar mallen.
- **Synligt på sidan:** längst ner i ytan står *JS-API för automation och AI-agenter: rtplEditor.help()*, på startskärmen, i alla tre lägena och även när sidopanelerna är dolda. En agent som bara läser sidtexten eller tillgänglighetsträdet hittar alltså API:t. Raden är en knapp som visar samma text som `help()` i en ruta på sidan, utan dialogruta som blockerar.

Rekommenderad arbetsgång: `info()` → `find()` → `get(id)` → ändra med `set`, `move` eller `resize` → `changed()` → `preview(true)` för att granska → `sql()`.

| Typ | Anrop |
|---|---|
| Läser bara | `help`, `info`, `docs` (listar öppna mallar), `snapshots`, `layout`, `measure`, `find`, `get`, `selection`, `template`, `changed`, `warnings` |
| Ändrar mallen, går att ångra | `set`, `addField`, `batch`, `apply`, `restore`, `move`, `resize`, `duplicate`, `remove`, `paste`, `reorder`, `undo`, `redo` |
| Öppnar mallar | `open` (ersätter de öppna utan att fråga), `openOverlay`, `activate` |
| Ändrar bara vyn eller markeringen | `select`, `copy`, `preview`, `mode`, `snapshot` (sparar en version, mallen ändras inte) |
| Ger SQL som text | `sql()` kör ingenting. Den fyller i och sparar SQL-uppgifterna (namn, pgm, ForetagKod, sprakkod) men ändrar inte mallen |

| Anrop | Gör |
|---|---|
| `open(text)`, `openOverlay(text, namn)` | Öppnar en mall utan bekräftelsedialog, eller lägger till en överlagring |
| `info()`, `docs()`, `activate(i)` | Läget: version, antal objekt och om mallen är ändrad. `docs()` listar de öppna mallarna (rapportmall och överlagringar), inte dokumentation |
| `find({kind, name, table, text, parent})` | Söker objekt. Ger id, typ, term, position och storlek |
| `layout({parent, kind, all, overlays, text, page})` | Alla objekt i ett anrop: id, typ, text (för datafält `tabell.term`), x, y, bredd, höjd, typsnittsstorlek, färg, fet och gömd. NoName-platshållare tas med bara med `all: true`. `parent` kan vara en ram eller ett fönster. Med `overlays: true` kommer även de andra öppna överlagrade mallarnas objekt med, märkta `overlay` och med id som slutar på `@index`; de går bara att läsa. Med `text: true` blir svaret en rad per objekt (id, typ, text, x y, bredd×höjd, typsnittsstorlek), kortare för verktyg med längdgräns, i sidor med `page` |
| `measure(text, typsnitt)`, `measure(id)` | Textens bredd och höjd i pt. Typsnittet anges som `{face, size, bold, italic}` eller som id för ett fält eller fönster. Mäts i webbläsaren, så Jeeves utskrift kan skilja något. `measure(id)` på en fast text mäter fältets egen text och ger också `fieldWidth` och `fits`. `addField` ger samma tre värden för fast text |
| `get(id)`, `get([id, id], nycklar)`, `set(id, {egenskap: värde})` | Läser och sätter egenskaper, även typsnitt: `face`, `size`, `bold`, `italic`, `underline`, `color`. Id `'header'` är mallhuvudet. `get()` på ett datafält ger `label`, den synliga fasta text som står närmast till vänster på samma rad (inom 3 pt i höjd och högst 40 pt bort), och på en sådan text `labelFor`. Formatet kopplar inte ihop dem, så kopplingen är en gissning från läget. `set()` ger också `before` (läge och storlek före) och `warnings`, de varningar som tillkom. Med en lista nycklar, t.ex. `get(id, ['x', 'y', 'width'])`, ges bara de, och en lista id ger ett svar per id |
| `addField(fönsterId, {type, ...})` | Lägger till ett fält sist i fönstret och ger det nya fältet med id. `type` är `'text'` (fast text), `'data'` (datafält, kräver `name`) eller `'bitmap'`. Utan `type` blir det datafält om `name` eller `table` anges, annars fast text. Typsnittet tas från fönstrets sista fält av samma slag (annars något annat fält, sist fönstret), så att fältet liknar texterna intill. Övriga egenskaper anges som i `set()`. Svaret har `warnings`, till exempel om fältet hamnar utanför sidan eller fönstret. Anropet stoppas inte av det |
| `addLine(fönsterId, {x, y, width, color, size})`, `addBox(fönsterId, {x, y, width, height, radius})` | `addLine` gör en färgad vågrät linje av understreck i textfärgen, eftersom formatet saknar linjer och ramar alltid är svarta. `y` är ungefär där strecket hamnar; fältet läggs en teckenhöjd högre, och svaret har `lineY`. Nya fält ärver typsnitt från fönstrets sista fält av samma slag men hoppar över linjer och rutor, och svaret från `addField` visar typsnittet. `addBox` gör en ruta som en tom fast text med ram, med rundade hörn när `radius` är större än 0. Utan `width` får `addField` textens uppmätta bredd plus 2 pt |
| `help('set')`, `help('set', typ)` | Skrivbara egenskaper med typ, enhet och förklaring, för `text`, `data`, `bitmap`, `window`, `frame` eller `header`. Listan byggs från samma definitioner som egenskapspanelen och `set()` |
| `help('format')` | Det formatet inte kan: ingen bakgrundsfyllning, ramar och linjer ritas svarta, fast text är alltid vänsterställd. Visar hur en rundad ruta ritas med en tom fast text och `frameType: 2`. Två fasta texter med samma text i ett fönster går bra: Jeeves spärr mot dubbletter ("Duplicated field detected") jämför fältobjekt, inte text |
| `move(ids, dx, dy)`, `resize(id, b, h)` | Flyttar (med innehåll) och ändrar storlek, i pt. `move` ger varje objekt med `before` och `warnings`, de varningar som tillkom |
| `spaceRows(rader, steg, {start})` | Jämnt radavstånd: varje rad är ett id eller en lista id som flyttas tillsammans, till exempel ledtext och datafält. Första raden står kvar (eller hamnar på `start`) och varje rad hamnar `steg` pt under den förra, i ett ångra-steg. Inuti `batch` och `apply` ger `set`, `move` och `spaceRows` inga varningar för mellanlägen; läs `warnings()` efteråt |
| `openExample('faktura')` | Öppnar ett exempel (`faktura` eller `plocklista`, även förkortat `plock`), med sina överlagringar, utan att fråga. Utan öppen mall ger `info()` också `autosave`, det autosparade läget med antal ändrade mallar, och `snapshots()` ger en tom lista |
| `projects()`, `saveProject(namn?, {overwrite})`, `openProject(namn)`, `deleteProject(namn)`, `exportProject(namn?, {page})`, `importProject(json, namn?, {overwrite})` | Projekten i webbläsaren, samma som under Projekt. `saveProject` sparar alla öppna mallar; utan namn det öppna projektet, och ett annat befintligt projekt skrivs bara över med `overwrite: true`. `openProject` ersätter de öppna mallarna utan att fråga. `deleteProject` går inte att ångra. `exportProject` ger projektet som JSON-text (med `page` i sidor om 900 tecken) och `importProject` sparar sådan text som ett projekt. `info().project` är det öppna projektets namn |
| `library()`, `libraryRestore(namn)` | Överlagringarna i biblioteket med `changed` när texten skiljer sig från när posten skapades. En öppen överlagring som finns i biblioteket (`docs()` visar `library: true`) sparas tillbaka dit vid varje ändring och syns i alla mallar som pekar på den. `libraryRestore` återställer en post som inte är öppen; en öppen återställs med `activate(index)` och `restore('original')` |
| `help('api')`, `help(metod)`, `help('exempel')` | En rad per metod med anrop och svar, eller bara en metods rad. `help('exempel')` visar hur ett datafält och dess ledtext flyttas, krockar kontrolleras och flytten ångras. Långa hjälptexter delas i sidor på under 1 000 tecken, eftersom verktyg kapar längre svar: `help('api', 2)`, `help('set', 2)`. Sista raden säger hur nästa sida hämtas |
| `duplicate(id)`, `remove(ids)`, `reorder(id, 'first'\|'last')` | Duplicerar, tar bort, ändrar ordning |
| `copy(ids)`, `paste(kopia, målId)` | Kopierar mellan mallar och versioner |
| `undo()`, `redo()`, `preview(på, {rows, data, zoom})`, `warnings({level, code, id})`, `mute(kod)` | Ångra, förhandsvisning, varningar. Förhandsvisningen är skrivskyddad: ändringar kastar ett fel tills `preview(false)`. `preview(true, {rows: 12, data: {ftgnamn: 'AB Exempel'}, zoom: 1})` sätter antal exempelrader, egna exempelvärden (sparas inte) och zoom. Zoom är en faktor (1 = 100 %) eller text som `'150%'`. `warnings()` ger alltid `[{level, code, ids, message}]`, där `level` är `warning` eller `info` och `code` är `page`, `parent`, `dup`, `wide`, `overlap`, `shortened` (datafält kortare än i originalet), `box`, `fill` (text på en platta i symboltypsnitt eller på en linje), `shadow`, `color` (färgad text i en mall som skrivs ut svartvitt) eller `general`. Med `text: true` blir det en rad per varning, i sidor. Överlapp under 1 pt räknas inte. `mute('overlap')` gör en kod till upplysning tills sidan laddas om, `mute(null)` slår på allt igen. Ett fel i `batch(fn)` säger vilket anrop som föll, med metod och argument. `info()` har `rowsPerPage`, ungefär hur många rader skrollfönstren får plats med per sida |
| `lastError()` | Senaste felet från ett anrop: `{method, message, at}`. Fel kastas med en förklaring, men vissa webbläsarverktyg visar bara att anropet misslyckades |
| `batch(fn)`, `apply([[anrop, ...argument], ...])` | Flera ändringar som ett enda ångra-steg. Kastar något rullas hela batchen tillbaka, även gör om-historiken, och felet kastas vidare (i `apply` med stegnummer). `fn` ska vara synkron. `undo`, `redo`, `open`, `openOverlay` och `activate` går inte inuti en batch. `batch(fn, {exitPreview: true})` går till design först om förhandsvisningen är på |
| `snapshot(namn)`, `snapshots()`, `restore(id eller namn)` | Sparar mallen som den är och går tillbaka till den senare, utan att räkna ångra-steg. `restore` är själv ett ångra-steg och ändrar inte vad Original jämförs med. Versionerna finns per mall så länge sidan är öppen och sparas inte i projektet. `restore('original')` går tillbaka till mallen som den öppnades, `forget(id)` tar bort en sparad version, och `diff()` (eller `diff(id)`) ger raderna som skiljer: `[{line, original, current}]`. `diff('original', {objects: true})` ger skillnaderna per objekt: `[{change, id, type, text, changes}]`, där `change` är `ändrad`, `tillagd` eller `borttagen` och `changes` har egenskapsnamnen från `get()` med värdet före och efter. `diff('original', {text: true})` ger samma sak som en rad per objekt, i sidor. Objekt paras ihop på typ och text, så att ett objekt som lagts till mitt i inte jämförs med grannen, och långa rader av understreck skrivs `189 × _`. `info()` visar också om mallen skrivs ut i färg eller svartvitt. Sparade versioner finns bara medan mallen är öppen. `open()` tar bort dem och anger då `lostSnapshots` i svaret |
| `mode('design' \| 'preview' \| 'code')` | Byt läge; utan argument nuvarande läge |
| `template()`, `changed()`, `sql({name, pgm, foretagKod, sprakkod})` | Hämtar mallen som text eller SQL. `template({page})` ger texten i bitar om 900 tecken, `{page, pages, length, text}`. `diff(text)` jämför med en malltext du sparat själv och ger en tom lista när de är lika |

**Storlek på fält.** I mallen har ett fält ingen bredd eller höjd. För fast text är `length` bredden i pt och `isLinked` höjden i pt. För ett datafält är `length` längden i tecken och `isLinked` en ja/nej-flagga (länka vid utskrift), och höjden följer typsnittet. `get()` ger därför både `width`/`height` (i pt, så som fältet ritas) och de lagrade värdena i `props`. `set()` och `addField()` tar `right` i pt för högerkanten (med `pad` i pt för luft i bredden när fast text högerställs), och `width` och `height` i pt som alias. Fast text ritas alltid vänsterställd, så `right` utan `width` sätter bredden till textens uppmätta bredd och texten slutar vid `right`. Med `width`, och för andra objekt, hamnar objektets högra kant vid `right`. Aliasen: för fast text skrivs de till `length` och `isLinked`, för ett datafält räknas `width` om till hela tecken, så bredden avrundas (33 pt kan bli 35 pt), och `height` ger fel. En bitmapps storlek kommer från bildfilen och går inte att sätta.

Exempel: lägg en fast text i fotens fönster.

```js
rtplEditor.addField('window:2.0', { prompt: 'Exempelbolaget AB, Exempelgatan 1', x: 40, y: 745, width: 200 });
```

Id:n har formen `frame:0`, `window:0.2` och `field:0.2.5` och räknas om när objekt läggs till eller tas bort. Hämta dem igen med `find()` efter sådana ändringar. Fel kastas som undantag med en förklaring, och allt går att ångra. Värdena kontrolleras: tal ska vara ändliga (numeriska strängar som `'50'` godtas), `size` och storlekar i `resize` minst 1, och ja/nej-egenskaper tar bara `true`/`false` eller `1`/`0`. Mått har ett minsta värde: bredd och höjd på ramar och fönster och bredd på fast text minst 1, linjetjocklek och hörnradie minst 0, längd på datafält minst 0 (NoName-fält har 0), höjd på fast text minst 0 (0 ritas i typsnittets höjd), decimalnollekontroll minst -1. Position, offset och utskriftskvalitet får vara negativa. Koder (`fieldType`, `frameType`, `scrollType`, `orientation`, `printerColor`, `duplex`) måste vara giltiga, och felet listar dem. `paperSize` tar alla DMPAPER-koder från 1. Gränserna gäller nya värden: en mall som redan har ett lägre värde eller en okänd kod öppnas och sparas oförändrad, och koden får stå kvar. `help('set')` visar gränser och koder. Ett ogiltigt värde ändrar inte mallen, lämnar inget ångra-steg och behåller gör om-historiken.

Exempel för en agent: *Öppna mallen, gör alla fält i fönstret rbhoe fetstilade och hämta SQL:en.*

```js
rtplEditor.open(mallText);
const w = rtplEditor.find({ kind: 'window', name: 'rbhoe' })[0];
for (const f of rtplEditor.find({ parent: w.id })) rtplEditor.set(f.id, { bold: true });
rtplEditor.sql({ name: 'Orderbekräftelse', pgm: '', foretagKod: 1, sprakkod: '' });
```

Agenten ska aldrig köra SQL:en själv. Den slutar med `ROLLBACK`, och någon som har kontrollerat ändringen byter till `COMMIT`.

### Projekt (sparas i webbläsaren)

Arbetet sparas automatiskt i webbläsarens localStorage. Det gäller rapporten, överlagringarna, ändringarna och SQL-uppgifterna. När du öppnar editorn igen visas **Fortsätt där du var**.

- **Projekt…** sparar arbetsytan under ett namn, till exempel "Orderbekräftelse". Där kan du också öppna och ta bort sparade projekt. `Ctrl+S` sparar det öppna projektet.
- Ett projekt behåller originaltexten från databasen. Ändringsmarkeringen och SQL:en räknas därför fortfarande mot databasen.
- Allt ligger bara i den här webbläsaren på den här datorn och skickas ingenstans. Ångrahistoriken sparas inte. Att rensa webbläsardata tar bort projekten.

### Fokusläge: en ram i taget

Dubbelklicka på en ram eller på något i den, eller dubbelklicka på ramen i trädet. Du kan också klicka **Redigera ramen i fokusläge** i egenskapspanelen.

- **Övriga ramar:** de tonas ner och låses. Ytan zoomar så att ramen fyller bredden.
- **Markering:** klick, ruta och `Ctrl+A` når bara ramens fönster och fält.
- **Trädet:** det visar bara ramens innehåll. Överst står vilken ram du är i och hur många fönster den har.
- **Isärdragen vy:** i mallen ligger en rams skrollfönster ofta på samma plats, ovanpå varandra, eftersom de skrivs efter varandra vid utskrift. Ramar kan också överlappa varandra. Editorn ritar därför skrollfönstren under varandra i mallens ordning, med namnet ovanför varje fönster, och ramarna under varandra så att inget ligger ovanpå något annat. En ram som växer flyttar ned ramarna under den, och sidan blir längre än pappret. Det är bara visningen: drar du ett fält 10 pt nedåt flyttas det 10 pt i mallen, och X, Y och linjalerna visar de riktiga värdena. Stäng av under **Visa → Dra isär ramar och skrollfönster** för att se mallen exakt som den är lagrad. Förhandsvisningen påverkas inte.
- **Koordinater:** X och Y visas relativt ramens hörn ("X i ramen"). Värdet på sidan står i verktygstipset. Editorn räknar om till absoluta koordinater när den sparar, eftersom formatet bara har absoluta koordinater.
- **Varningar:** fält som sticker ut ur sitt fönster och fönster som sticker ut ur ramen visas överst.
- **Lämna:** `Esc` avmarkerar först och lämnar sedan ramen. **Lämna ramen** eller dubbelklick på tom yta fungerar också.

Att ändra X eller Y i egenskapspanelen flyttar nu ett fönster eller en ram tillsammans med innehållet, precis som när du drar.

### Förhandsvisning

**Förhandsvisning** visar exempelvärden i datafälten och döljer hjälpramar, namn och osynliga objekt. Rutan bredvid anger antal exempelrader.

En mall som skrivs ut svartvitt förhandsvisas i gråskala. En markerad platta i symboltypsnitt läggs inte ovanpå texten.

I designläget visas datafält med svart text i blått, så att de skiljer sig från fast text. Datafält med en annan färg visas i sin egen färg, så att t.ex. vit text på en mörk platta syns.

Varningslistan räknar ett datafält som blivit kortare än i originalet, eftersom längre värden då kapas vid utskrift. Text ovanpå en platta i ett symboltypsnitt (t.ex. Webdings) eller på en linje av understreck räknas som en upplysning.

- Skrollfönstren i en ram läggs efter varandra från ramens överkant, i mallens ordning, rad för rad, tills ramen är full. Skrollfönster som ligger helt utanför ramen räknas som parkerade och visas inte. Fönster för sidbrytning (namn med `pagebreak`) och delsummor (skrolltyp 101/102) döljs. Vilka fönster som faktiskt skrivs bestäms av rapportprogrammet, så bilden är ungefärlig. Fönster som ligger på samma plats i mallen, till exempel alternativ för olika dokumenttyper, visas ovanpå varandra.
- **Exempeldata…** tar egna värden, en rad per term: `term=värde` eller `tabell.term=värde`. Skilj värden per rad med `|`. Värdena sparas bara i webbläsaren (localStorage). Termer utan eget värde får en gissning utifrån termens namn (datum, antal, belopp, nummer, namn, adress, referens, text) och längd. Justeringen används bara när namnet inte säger något: ett högerställt fält med okänd term visar ett belopp.
- Förhandsvisningen är skrivskyddad. Stäng den för att flytta objekt.

### Överlagrade mallar (`pgm = mall`)

Sidhuvud och sidfot ligger som egna rader i `rtpl` med `pgm = mall`. Rapportmallens huvud listar vilka den använder. Jeeves klarar högst 100 överlagringar per mall och avbryter utskriften om det är fler, så editorn varnar då.

- **+ Överlagring…** lägger till en överlagrad mall bredvid rapporten. Namnet föreslås från rapportens lista. Klistrar du in eller drar in en överlagrad mall när en rapport är öppen, läggs den till på samma sätt.
- Listan **Redigerar** byter mall. Mallen du redigerar är aktiv, och de övriga visas i grått bakom: överlagringarna bakom rapporten och rapporten bakom överlagringen. Kryssrutan **Bakom** döljer dem.
- Varje mall har egen ångrahistorik. Osparade mallar markeras med ● i listan.
- **SQL…** fyller i `name` och `pgm = mall` för en överlagring. Ändrar du namnet där byter mallen namn i listan.
- En överlagrad mall kan också öppnas ensam. Den saknar eget mallhuvud, så sidan blir A4 om ingen rapport är öppen.

Begränsningar:
- Ingen förhandsvisning med data.
- Nya datafält skapas genom att duplicera ett befintligt och byta term.
- Teckenbredder är ungefärliga jämfört med Jeeves utskrift.

`web/rtpl-editor.html` genereras från `src/*.ts`, `web/index.src.html` och `web/app.js`. Bygg om filen efter ändringar:

```powershell
npm run build
```

| Fil | Innehåll |
|---|---|
| [docs/rtpl-format.md](docs/rtpl-format.md) | Formatspecifikation, framtagen ur Jeeves läsare i `plugin\TemplEdit\jvs01.dll` och verifierad mot 1271 mallar |
| `src/cst.ts` | Förlustfri parser: `serialize(parse(s)) === s` |
| `src/model.ts` | Typade vyer: mallhuvud, kopia, ram, fönster, fält, typsnitt, med Jeeves egna fältnamn |
| `test/` | Enhetstester och korpustest |
| `web/` | Webbeditorn (källor + genererad `rtpl-editor.html`) |

## Köra testerna

Kräver Node 24 eller senare (kör `.ts` direkt). Inga beroenden behövs.

```powershell
npm test
```

Korpustestet körs mot riktiga mallar. De ligger aldrig i repot eftersom det är kunddata. Exportera `rtpl` till en mapp med en `.rtpl`-fil per mall (UTF-8) och peka ut mappen:

```powershell
$env:RTPL_CORPUS = 'C:\temp\rtpl'; npm test
```

Redigeringstesterna (`test/editor.test.ts`) bygger `web/rtpl-editor.html` och kör editorn i en headless Chrome eller Edge via `window.rtplEditor`. De ändrar, flyttar, duplicerar, tar bort, kopierar och klistrar in, och kontrollerar att varje resultat är en giltig mall och att ångra ger tillbaka originalet tecken för tecken. Webbläsaren styrs direkt via DevTools-protokollet, så inga paket behövs. Hittas ingen webbläsare hoppas testerna över. Ange sökvägen själv vid behov:

```powershell
$env:RTPL_BROWSER = 'C:\Program Files\Google\Chrome\Application\chrome.exe'; npm test
```

## Exempel

```ts
import { RtplTemplate } from './src/model.ts';

const t = RtplTemplate.parse(templateText);
for (const frame of t.frames)
  for (const w of frame.windows)
    for (const f of w.fields) if (f.get('table') === '__func') f.set('invisible', true);
const sparad = t.serialize(); // ändrar bara de värden som satts
```

`set()` kodar värdet som Jeeves vill ha det: citat runt värdet om det innehåller komma. Värden med `"`, `{`, `}`, radbrytningar eller fler än 1 022 tecken avvisas, eftersom Jeeves inte kan läsa dem (Jeeves tar bort alla citattecken när mallen läses).
