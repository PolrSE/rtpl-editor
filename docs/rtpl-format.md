# Jeeves rtpl – formatspecifikation

Underlag:

- Dekompilering av mallmotorns läsare i `<Jeeves-server>\plugin\TemplEdit\jvs01.dll` (Ghidra via REA).
- 1271 mallar ur tabellen `rtpl` i flera Jeeves-installationer (används bara för statistik, ingår inte i repot).
- Hjälpen doc_1022 "Mallhanterarens knappar och linjer".

Markering:

- **[kod]** = verifierat i läsaren, med fältnamnet som Jeeves själv loggar.
- **[data]** = stämmer i alla 1271 mallarna.
- **[antag]** = slutsats som inte är verifierad.
- **[okänt]** = vet inte.

Evidens (REA, sha256 `df57117f…` för jvs01.dll):

| Läsare | Funktion | Evidens |
|---|---|---|
| Mallhuvud (`FormTemplate.cpp`) | 0x1800323e7 | `ev_4d0937ca…` |
| Ram (`TFrame`) | FUN_1800408c0 (skrivare FUN_180043f00) | `ev_6a17024c…`, `ev_69dbc3a6…` |
| Fönster, basdel (`Field.cpp`) | FUN_18001a250 | `ev_65789e45…` |
| Fönster (`TBox`, `Box.cpp`) | FUN_180006380 | `ev_273e4641…` |
| Fält (`TField`) | FUN_18001aa30 | `ev_ad3feecc…` |
| Typsnitt (`TFontInfo`) | FUN_1800265f0 | `ev_e282c790…` |

## 1. Lagring

- Tabell `rtpl` i site-databasen. Kolumner:
  - `name` (mallnamn)
  - `pgm` (rapportprogram, t.ex. `rfaktfu`; `mall` = överlagrad mall)
  - `ForetagKod` (9999 = gemensam)
  - `sprakkod`
  - `template` nvarchar(max)
  - `RegDat` och `RowCreated`/`RowUpdated`
- Historik ligger i `rtpl_ver`.
- Texten är en "BLOB template stream". Läsaren tolkar den som UTF-16LE.

## 2. Syntax

- Ett träd av `{ … }`. Varje nod består av kommaseparerade positionsfält.
- Därefter kommer ev. barnnoder direkt efter sista fältet, utan komma.
- Radbrytningar är bara blanktecken. Jeeves skriver geometrin på en rad och typsnittet på nästa. Behåll det vid skrivning.
- **LF räcker som radslut.** Jeeves skriver CRLF, men läsaren i jvs01.dll klarar båda: mellan noder hoppar den över allt fram till nästa `{` eller `}`, heltal tolkas med CRT-funktionen som hoppar över inledande blanktecken, och kopians namn trimmas på både `\r` och `\n` i slutet. Ingen sträng eller Y/N-flagga står direkt efter en radbrytning. **[kod]**
- Strängar med komma citeras: `"Egna företaget, best header"`. Fältvärden får **inte** innehålla `{` eller `}`. Felmeddelandet "Fixed text must not contain any of {}" visar att `{` och `}` inte kan escapas. **[kod]**
- **Citattecken kan inte lagras.** Läsaren i jvs01.dll (FUN_18006d630) behandlar varje `"` som en växel för citerat läge och tar bort den. Det gäller var som helst i värdet, inte bara i början. `""` blir alltså ingenting, och ett ensamt `"` gör att följande komman räknas in i värdet tills nästa `"`. Inom citat avslutar varken `,`, `{`, `}` eller radbrytning värdet. Utanför citat avslutar bara `,`, `{` och `}`. **[kod]**
- Ett strängvärde får vara högst 1 022 tecken. Längre värden loggas som "String buffer overflow attempt detected, string truncated" och inläsningen misslyckas. **[kod]**
- Y/N-flaggor läses som första tecknet, versal-okänsligt: `Y` = sant. **[kod]**
- Enhet: punkter (1/72 tum), sidan A4 = 595×842. Pappersmått anges dock i 0,1 mm. **[kod]**: läsaren räknar om skrivarens pixlar med `/(LOGPIXELS/72)`.

### Hierarki

```
Mallhuvud {ver, …}
  {överlagrade ramar}             ← t.ex. {Sidhuvud,Sidfot}
  {Original | Kopia nr N          ← en nod per kopia
    {ver,Frame_xxx,… ram          ← ramar
      {fönster …                  ← fönster
        {fält …}                  ← fält
```

En överlagrad mall (`pgm = mall`) saknar mallhuvud. Den börjar direkt med en ram, till exempel `26,Frame,27,744,532,62,0,1,16,N`. **[data]**

## 3. Mallhuvud

Versionen är första värdet. Värden i drift: 23 (887 mallar), 25 (185) och 26 (168). Version > 26 avvisas med "too new template". **[kod]**

| # (v23) | Namn **[kod]** | Exempel | Kommentar |
|---|---|---|---|
| 0 | TemplateVersion | 23 | |
| – | *(v ≥ 25)* typsnittsblock, 16 värden | `0,…,0,,0` | [antag] typsnitt för exporttext (hjälpen: "Exporttext typsnitt") |
| – | *(v ≥ 24)* `{typsnitt,…}` | `{}` | [antag] inbäddade typsnitt i PDF. Förekommer även i enstaka v23-mallar, känns igen på formen **[data]** |
| 1 | PrinterName | `Drag2PDF`, `\\server\skrivare` | tomt = standardskrivare |
| 2 | PortName | tomt | används inte längre |
| 3 | PrintoutOrientation | 1/2 | DMORIENT: 1 stående, 2 liggande |
| 4 | PaperTray | 1, 2, 7, 15, 260 | DMBIN (7 = auto, ≥256 drivrutinsspecifik) |
| 5 | PaperSize | 9 | DMPAPER (9 = A4, 1 = Letter) |
| 6 | PaperLength | 2970 | 0,1 mm |
| 7 | PaperWidth | 2099/2100 | 0,1 mm |
| 8 | PrintQuality | -3 | DMRES_MEDIUM |
| 9 | PrinterColor | 1/2 | 1 svartvitt, 2 färg |
| 10 | Duplex | 1 | 1 simplex, 2/3 duplex |
| 11 | YResolution | 0 | |
| 12 | PrinterTTOption | 0 | används inte längre |
| 13 | (föråldrat) | tomt | **[kod]** läses och kastas; skrivaren skriver alltid tomt |
| 14 | CopyQuestion | 1 | v > 14. **[kod]** Visar Windows utskriftsdialog vid utskrift; avbryts den avbryts utskriften. Med 0 används skrivaren direkt. **[kod]** Kryssrutan med kontroll-id 106 i mallens inställningsdialog: dialogen sätter den från värdet när den öppnas, och OK-hanteraren läser den med IsDlgButtonChecked och sparar den i mallobjektet (TTemplate+0x23AF, samma byte som läsaren fyller i). |
| 15 | ShowGrid | 0/1 | v > 18 |
| 16 | GridSize | 14 | v > 18 |
| 17 | (föråldrat) | 0 | **[kod]** läses och kastas; skrivaren skriver konstant `0` |
| 18 | SendDocMultiple | 0 | v > 20 **[kod]** Lagras i mallobjektet (TTemplate+0x23A1) och visas i inställningsdialogen, men ingen kod i jvs01.dll läser värdet utöver läsaren, dialogen och skrivarna. Namnet finns inte i JvsSvr.dll eller klienten. Utskriften påverkas alltså inte av jvs01. [antag] att värdet saknar effekt eller används av en annan Jeeves-modul via mallhuvudets position |
| 19 | BatchPrint | 0 | v > 21 **[kod]** Samlad textutskrift (TTemplate+0x23A2). Med 1 ritas fältens text inte direkt: varje text läggs i en kö (`TBatchJob`: position, justering, typsnitt, text), och kön ritas ut i ett svep när sidan avslutas (FUN_1800382C0, med SetTextAlign för höger- eller vänsterjustering). Därefter töms kön. Texten hamnar därmed ovanpå allt annat som ritats på sidan. I vissa utskriftslägen stängs flaggan av automatiskt innan utskriften (TTemplate+0x2569 satt). [antag] att det läget är export |

Huvudläsare FUN_1800320a0, huvudskrivare FUN_180036850 (`ev_8d030462…`, `ev_43ae28ee…`). Tidigare versioner av specen hade [17]–[19] förskjutna ett steg.

Därefter följer ett barn med namnen på de överlagrade ramarna (`OverlayedFrameNames`). De pekar på mallar med `pgm = mall`.

## 4. Kopia

`{Original` eller `{Kopia nr N`, alltså bara ett namn, följt av ramnoder. Varje kopia har sina egna ramar, fönster och fält. Läsaren klagar om olika slags kopior blandas ("Cannot mix different types of copies"). **[kod]**

## 5. Ram (Frame)

`{26,Frame_rbhoe,34,12,525,270,0,1,4,N` följt av fönster.

| # | Namn | Kommentar |
|---|---|---|
| 0 | (version) | [antag] samma som mallversionen; läsaren loggar "Version=1, not in BLOB" |
| 1 | Name | `Frame_<namn>`; `Frame_Page_Frame` = sidans huvudram |
| 2–5 | X, Y, Width, Height | |
| 6 | FrameType | 0 ingen, 1 fyrkantig, 2 rundade hörn **[kod]** |
| 7 | PenSize | linjetjocklek |
| 8 | CornerDiameter | hörnradie |
| 9 | ContinuationFrame Y/N | **[kod]** sätts när mallen genereras: Y för en ram som bara ska skrivas på fortsättningssidor (taggen `outonpageoverflow` i rapportprogrammet, §11). Påverkar inte utskriften. N i alla 4 616 ramar i korpusen |

Två fönster med samma namn i en ram ger "A box with this m_name already exists, discard the new box!". **[kod]**

## 6. Fönster (Box)

34 värden. Exempel:

```
{rbhoe,Beställningshandling,34,12,524,264,
0,1,0,-13,0,-10,0,0,400,0,0,0,0,3,2,1,34,Arial,0,0,0,0,0,0,0,2,Y,N
```

| # | Namn **[kod]** | Hjälpen (doc_1022) |
|---|---|---|
| 0 | Name | fönsternamn |
| 1 | PromptText | beskrivning |
| 2–5 | X, Y, Width, Height | X/Y/Bredd/Höjd |
| 6 | FrameType | Ram vid utskrift (0/1/2) |
| 7 | PenSize | tjocklek |
| 8 | CornerDiameter | radie |
| 9–24 | Typsnitt (16 värden, §8) | typsnitt |
| 25 | ScrollType | 0 Fast position, 1 Vertikal skroll, 2 Horisontell-vertikal, 101 HEADER_SUBTOTAL, 102 FOOTER_SUBTOTAL |
| 26 | SpaceBeforeFirst | Offset Första |
| 27 | SpaceBeforeAllButFirst | Offset Övriga |
| 28 | Scaling (0/1) | Skalning |
| 29 | UserPageBreak (0/1) | Generera sidbrytning **[kod+dialog]**: ny sida om fönstret inte står överst på sidan |
| 30 | PaintOff | **[kod]** layouttillstånd som räknas om vid inläsning för skrollfönster, ingen inställning |
| 31 | Level | Nivå 0–7 **[kod]**: numret på den rapportnivå (`ZLevel` i JvsSvr.dll) som fönstrets ram hör till, alltså den select-nivå i rapportprogrammet som fönstret hämtar data från. Samma värde loggas som "Level=" i `ZLevel.InitScan`. Visas som prickar i fönstrets namnlist. |
| 32 | NewPage Y/N | **[kod+dialog]** "New page": när ramen med fönstret skrivs ut startar först en ny sida |
| 33 | Invisible Y/N | Osynligt |

Därefter följer fältnoderna. Läsaren (fönstrets konstruktor i Box.cpp, rad 0x282) lägger varje inläst fält i fönstrets lista, men först letar den efter fältet i listan. Hittas det loggas "Duplicated field detected in window, discarded" och fältet tas bort. Jämförelsen gäller objektpekaren, inte innehållet, och varje fältnod blir ett nytt objekt. Två fält med samma text, term eller position i samma fönster läses därför in båda två; två fasta texter med samma text kastas inte. **[kod]** Bildfält vars bild inte går att ladda tas bort redan innan, och mallen markeras då som ändrad (TTemplate+0x23AD). **[kod]**

## 7. Fält

v23/v25 har 33 värden och v26 har 35. **[data]**: 124 627 + 23 474 fält med 33 värden och 22 874 med 35. Inga undantag.

```
{ftgnamn,fr,Företagsnamn,317,105,36,Y,N,N,N, ,1,N,N,1,
0,1,0,-1,-13,0,-10,0,0,400,0,0,0,1,3,2,1,34,Arial,0}
```

| # v23/25 | # v26 | Namn **[kod]** | Kommentar / hjälpen |
|---|---|---|---|
| 0 | 0 | Name | termnamn; tomt = fast text |
| 1 | 1 | FieldTable | tabell, eller pseudotabell (se nedan) |
| 2 | 2 | PromptText | ledtext; för fast text själva texten; för bitmapp sökvägen |
| 3 | 3 | X | |
| 4 | 4 | Y | |
| 5 | 5 | Length | Längd i tecken; för fast text bredden i punkter. **[kod]** < 1 blir 1 för datafält som inte heter `NoName` (§11) |
| 6 | 6 | LeftJustification Y/N | Typ (vänster/höger) |
| 7 | 7 | Invisible Y/N | Osynligt |
| 8 | 8 | IsLinked Y/N (v ≥ 16) | Länka vid utskrift. **För fast text: höjden i punkter** (t.ex. 12) |
| 9 | 9 | UseAsBmp Y/N (v ≥ 20) | Bitmappsfält: ett datafält vars värde vid utskrift är sökvägen till en BMP-fil, som ritas som bild (§11) **[kod]** |
| – | 10 | FillChar (v ≥ 26) | Utfyllnadstecken **[kod+dialog]**; blanksteg = inget. ' ' (22 866 st), '/' (7), 'i' (1) |
| – | 11 | FillRight 0/1 (v ≥ 26) | Fyll till höger **[kod+dialog]**; värden > 1 räknas som 1 |
| 10 | 12 | SuppressOnZero Y/N (v ≥ 14) | Undertryck vid noll |
| 11 | 13 | ClipText Y/N (v ≥ 14) | Klipp text vid utskrift |
| 12 | 14 | FieldType | 0 fast text (21 578), 1 data (149 362), 2 bitmapp (33), 3 länkad ledtext (2): **[kod]** ritar ledtexten från ett annat fält med samma namn och tabell |
| 13 | 15 | FrameType | Ram vid utskrift |
| 14 | 16 | PenSize | |
| 15 | 17 | CornerDiameter, eller BMPScale om v ≥ 23 och FieldType = 2 | BMPScale är bildens skala i procent av bildens storlek i pixlar (§11). Saknas den (v < 23) gäller 100. En bitmapp har då ingen hörnradie **[kod]** |
| 16 | 18 | DecimalControl (v ≥ 17) | Decimalnollekontroll; -1 = standard |
| 17–32 | 19–34 | Typsnitt (16 värden, §8) | |

### Pseudotabeller

| Tabell | Antal | Betydelse |
|---|---|---|
| `__func` | 6280 | JML-funktion, t.ex. `nextreportpageno`, `fr_postadr` |
| `__p` | 4698 | rapportparametrar `k1`–`k9` (Jeeves, SIGN, FÖRETAG, SIDA …) |
| `__var` | 3167 | globala variabler, t.ex. `reportpageno`, `glob_faktsumma` |
| `prompt_<tabell>` | 2801 | [antag] ledtexten för en term i tabellen |
| `_string` | 2257 | [antag] konstant/översättningsbar text (`_s0` …) |

**NoName-fält [data]:** 69 749 fält (ungefär en tredjedel) heter `NoName`, har ledtexten `Prompt` och är datafält (typ 1). 69 585 har längden 0. Det finns ett per tabell i fönstrets nod, i 1 566 fönster alla på samma punkt, och 96 % pekar på tabeller som inget annat fält i fönstret använder. Editorn behandlar dem som dolda.

**[kod]** (JvsSvr.dll, §11): när en mall genereras från rapportprogrammet går `ZFrame.FromFrameToPrtMallGenerate` igenom fönstrets tabeller, även de som nås via many-to-one-relationer (`Jeeves_Load_TBD_From_System_Tables`), och lägger in ett fält per tabell: `GenerateField("NoName", <tabell>, "Prompt", 1, 0, len=0, 0, 0)`. De är alltså genererade markörer för vilka tabeller fönstret har tillgång till, och med längden 0 skrivs inget ut.

Specialnamn: `inv_printseqno_mask`. Läsaren reagerar på det namnet både på fönster och fält. **[kod]**

## 8. Typsnittsblock (16 värden)

Läsaren `TFontInfo` motsvarar Windows LOGFONT plus två egna värden. **[kod]**

| # | Namn | Typiskt |
|---|---|---|
| 0 | LogicalFontHeight | -13 (negativt = teckenhöjd i pixlar vid 96 dpi) |
| 1 | LogicalFontWidth | 0 |
| 2 | PrinterFontHeight (v ≥ 3) | -10 (≈ höjd × 0,75, alltså punkter) |
| 3 | LogicalFontEscapement | 0 |
| 4 | LogicalFontOrientation | 0 |
| 5 | LogicalFontWeight | 400 normal / 700 fet |
| 6 | LogicalFontItalic | 0 / 255 |
| 7 | LogicalFontUnderline | 0 |
| 8 | LogicalFontStrikeOut | 0 |
| 9 | LogicalFontCharSet | 0 / 1 |
| 10 | LogicalFontOutPrecision | 3 |
| 11 | LogicalFontClipPrecision | 2 |
| 12 | LogicalFontQuality | 1 |
| 13 | PitchAndFamily | 0 / 34 (loggas inte, [antag]) |
| 14 | LogicalFontFaceName | Arial |
| 15 | FontRGBColor | 0 (COLORREF 0x00BBGGRR) |

I fältnoder står fem värden före typsnittsblocket: `FieldType, FrameType, PenSize, Corner/BMPScale, DecimalControl`. Exempel: `1,0,1,0,-1`.

## 9. Versionsskillnader

| Version | Ändring |
|---|---|
| ≥ 3 | PrinterFontHeight |
| ≥ 6 | ram (FrameType/PenSize/Corner) på fält och fönster |
| ≥ 7 | Scaling |
| ≥ 8 | PenSize lagras (< 9: +1) |
| ≥ 10 | Offset Första/Övriga |
| ≥ 14 | SuppressOnZero, ClipText |
| ≥ 16 | IsLinked |
| ≥ 17 | DecimalControl |
| ≥ 20 | UseAsBmp, UserPageBreak |
| ≥ 23 | BMPScale för bitmappsfält |
| ≥ 24 | typsnittslista i huvudet |
| ≥ 25 | typsnittsblock i huvudet |
| 26 | två extra värden per fält |

Mallar under version 26 flaggas internt vid inläsning. [antag] De skrivs om som v26 när de sparas i mallhanteraren.

## 10. Avvikelser i verkliga mallar

Jeeves läsare tål dessa, så parsern gör det också och rapporterar dem som varningar. **[data]**: 5 av 1271 mallar.

- Mallen slutar innan sista `}` (3 mallar). Läsaren läser till slutet.
- `{}` (typsnittslistan) i en v23-mall (2 mallar).

## 11. Rapportmotorn på servern (JvsSvr.dll)

`<Jeeves-server>\JvsSvr.dll` (sha256 `714cb232…`, Delphi, x64) är rapportprogrammet. Den läser `rtpl`, kör rapporten och skickar fönster och fält till mallmotorn (`plugin\TemplEdit\Jvs32TemplateEditor.dll`) via callbacks. Underlag: strängar plus disassembly av de ställen som refererar dem (dumpbin). Ghidra hann inte analysera färdigt den 27 MB stora filen.

| Fakta | Markering |
|---|---|
| Högst **100 överlagrade mallar** per utskrift. `ZReportTemplate.StartProcess` jämför antalet med `0x64` och avbryter med "The maximum number of overlays (…) exceeded, aborting!". | **[kod]** |
| Mallen hämtas med `select count(*) from [<site>]..[rtpl] where … and [Name] = …`. Saknas den loggas "Missing template". Finns namnet bara under ett annat företag avbryts det med "Template not matching Company … owned by another company". | **[kod]** strängar, [antag] exakt villkor |
| Vid sparning anropas `Jeeves_SiteRep_RTPL_Ver_Proc @c_ReportName, @c_TemplateName, @c_IntrnCoNO` om proceduren finns. Den lägger förmodligen historiken i `rtpl_ver`. | **[kod]** anrop, [antag] vad proceduren gör |
| Mallgenerering från rapportprogrammet (`FromFrameToPrtMallGenerate` → `ZReportTemplate.GenerateWindow`/`GenerateField`): fält med taggen `HideWhenCreateRepTempl` tas inte med. Varje tabell får ett `NoName`-fält (§7). Pseudotabellerna `prompt_<tabell>` och `_string` byggs i samma steg (`ZFrameField.InitScan`). | **[kod]** |
| `GenerateField` tar namn, tabell, ledtext och fem heltal. Loggraden är "GenerateField ( namn, tabell, ledtext, a, b, len=c, d, e". `NoName` skickas med 1, 0, 0, 0, 0. Rapportmotorn lägger dem i en post (namn, tabell, ledtext på 0x00–0x10, a–e som int på 0x18–0x28) som jvs01.dll läser när fältet skapas (FTMMESSAGE 2 → TField-konstruktorn FUN_18001ccf0). | **[kod]** |
| `GenerateWindow(namn, ledtext, ScrollType, NewPage, x, y, w, h, Level)`: loggraden visar bara namnet och ScrollType. jvs01 lägger värdena i fönstret (FTMMESSAGE 1 → FUN_180007520). x och w räknas i fjärdedels tecken, y och h i åttondels rader, som för fälten. Level hämtas från fönstrets rapportnivå. | **[kod]** |
| **Dialogtexter.** Dialogerna i jvs01.dll har engelska texter. Värdprogrammet byter ut dem vid körning via exporten `SETITEMTEXTS(hWnd, id, text)`. Texterna hämtas av JvsSvr (`ZReportTemplate.GetItemTextsPhase2`, "got nil resource handle") ur en resursmodul. Serverns `LANG.DEF` anger en sådan per språk (`LangTemplN`, för svenska `JVS01SE.DLL`), men filen finns inte i de installationer vi har tillgång till. Etiketterna i editorn är därför egna översättningar av de engelska. | **[kod]** export och anrop, **[data]** LANG.DEF, [antag] att resursmodulen är `LangTemplN` |
| Heltalen i `GenerateField`, som jvs01 tolkar dem: **a** = FieldType (§7). **b** = LeftJustification (Y om b ≠ 0). **c** = längd i fjärdedels tecken: längden blir \|c\|/4, och ett negativt c nollställer en intern flagga (TField+0x9B) som inte sparas i mallen. **d** = kolumn i fjärdedels tecken: x = fönstrets x + d · medelteckenbredd / 4. **e** = rad i åttondels rader: y = fönstrets y + e · (teckenhöjd + radavstånd) / 8. Teckenmåtten kommer från fältets typsnitt (GetTextMetrics). Övriga flaggor börjar som N, och Invisible blir Y om kopian är markerad för det (TCopy+0x23A7). | **[kod]** |
| Ramar i rapportprogrammet har egna taggar som styr sidbrytning och utskrift: `newprintdocument`, `restartpagenocount`, `noprint`, `headeronnewpage`, `headeronstartofbody`, `noheader`, `newpage`, `outonpageoverflow`, `outonbreak`, `repeatonpageoverflow`, `createnewframe`. Taggarna ligger i rapportprogrammets definition, inte i mallen. | **[kod]** |
| Sidbrytningsfönstren heter `_PageBreak_Header`/`_PageBreak_Footer`. Ramen `Frame_pgmrub`/`_pgmrub` (programrubriken) hanteras särskilt, intill villkoret "PageNumber < 2". `Frame_Page_Frame` är sidramen. | **[kod]** strängar, [antag] att rubriken bara skrivs på sida 1 |
| Jini-inställningen `SendTabToTemplate` påverkar hur fältvärden skickas till mallen. `var_ForcePrinter` tvingar fram en skrivare. | **[kod]** namn, [antag] effekt |
| Utskrift till fil namnges `%s_c%d.%s`, alltså en fil per kopia (`_c1`, `_c2` …). | **[kod]** sträng |
| XML-utskrift skriver `reportpgm`, `template`, `printer`, `nrOfCopies`, `outputProperties`, `langid` och `company` per dokument. Jini-nycklarna `XMLNoNewDocTag` och `XMLCharIgnoreList` styr formatet. | **[kod]** strängar |
| Valet av mall per mottagare görs utanför rtpl. `jvssiteoutputproperty` (OutputPgm, OutPutTemplate, PersSign, OutputDevId, OutputNrOfCopies, OutputProperties) och `ffld.documenttype` (per `yndreport`/`yndmall`/företag, med möjliga villkor på språk, land, kundkategori, kund, leveransplats och kontakt) avgör vilken mall och skrivare som används. | **[kod]** SQL-strängar |

### Mallmotorn: Jvs32TemplateEditor.dll och jvs01.dll

`plugin\TemplEdit\Jvs32TemplateEditor.dll` är ett tunt Delphi-lager. Det laddar `jvs01.dll` och skickar vidare anropen (`STARTGEN`, `STARTPROC`, `FTMMESSAGE`, `ADDFIELD2TEMPLATE`, `CREATENAMEDOVERLAYFRAME` …). Själva logiken ligger i jvs01.dll (sha256 `8ff473b2…`). Där skickar `STARTGEN` med pekare till rapportmotorns callbacks (`pTemplateGetTable`, `pTemplateGetField` …), och mallen byggs genom att jvs01 frågar tillbaka efter tabeller och fält.

| Fakta | Markering |
|---|---|
| **Längd 0 på datafält blir 1.** TField-läsaren (FUN_18001b820) sätter längden till 1 när FieldType ≠ 0, längden är < 1 och namnet inte är exakt `NoName`. Jämförelsen är skiftlägeskänslig. Bara `NoName` får alltså behålla längden 0. | **[kod]** |
| Fast text: läsaren tolkar IsLinked-strängen som tal och sparar den som Height. Length blir Width (§7). | **[kod]** |
| `FTMMESSAGE` wParam 4 tar ett fönsternamn vid utskrift. Namn som innehåller `_pagebreak_header`, `_pagebreak_footer` eller `_outonpageoverflow` behandlas som sidhuvud eller sidfot vid sidbrytning. Rapportmotorn lägger alltså på ramtaggarna som suffix på namnet. | **[kod]** |
| wParam 2 sätter rapportens standardtypsnitt: `DefReportFontName`, `DefReportFontSize`, `DefReportFontBold` och samma med `Header` för rubriker. De används när en mall genereras. | **[kod]** |
| **Bitmappsfält** (FieldType 2): läsaren laddar BMP-filen vars sökväg står på ledtextens plats (TField+0x108) och hämtar bildens bredd och höjd i pixlar med GetObject (TField+0x5C/+0x60). BMPScale (TField+0x90) läses bara om version ≥ 23 och FieldType = 2, annars sätts 100. Vid ritning blir storleken `pixlar × BMPScale / 100` i mallens enheter, och hela bilden sträcks in i den rutan med SRCCOPY (koden vid 0x18001F1CE och 0x180020E36). Bildens storlek står alltså inte i mallen; ritkoden räknar från bildens pixlar, inte från fältets Length. Går filen inte att läsa ritas ingen bild. | **[kod]** |
| **UseAsBmp** (TField+0x9C, läses som Y/N från v 20, annars N): ett datafält (FieldType 1) med flaggan tar samma väg som en bitmapp (FUN_18001FA40 och FUN_180022920 hoppar till bitmappsgrenen när FieldType = 2, eller FieldType = 1 och UseAsBmp). Vid utskrift får funktionen fältets datavärde (anropet vid 0x180016108), öppnar det som en fil och laddar bilden därifrån. Storleken räknas som för en fast bitmapp, men BMPScale läses bara för FieldType 2, så ett datafält ritas alltid i 100 %: en punkt per pixel. Flaggan gäller inte fast text. | **[kod]** |
| **Bildfil saknas eller är ogiltig** (FieldType 2 och datafält med UseAsBmp, FUN_18001FA40 och FUN_180022920): sökvägen öppnas först för läsning (`_wfopen` med "r"). Går den inte att öppna, eller är filen inte en bitmapp som går att ladda, visas en varningsruta (`MessageBoxExW`, flagga 0x30 = MB_ICONWARNING) med texten `<text 1250> '<sökväg>'.` och rubriken text 1253 (0x4E2/0x4E5). Texterna slås upp i mallens texttabell som värdprogrammet fyller via `SETITEMTEXTS`; saknas en text blir den "No translation found for for text id: <nr>". Saknad fil: ingen bild ritas och funktionen returnerar 0. Ogiltig fil: felet loggas också (Field.cpp, rad 0xA6A) och ritningen fortsätter utan bild. Rutan är modal, så [antag] en utskrift med många saknade bilder kräver ett klick per fält och sida. | **[kod]** |
| Exportformat (EDM/fil), index 0–10: pdf, rtf, htm, txt, xls, bmp, jpg, gif, emf, wmf, tif. | **[kod]** |
| **Skrivaren** (Save): ram FUN_180046f40, fönster FUN_18000c8b0, fält FUN_180021c40, typsnitt FUN_180028520, kopia FUN_1800163f0, huvud FUN_18003b2f0. Fönster-, fält-, tabell-, ledtexts- och typsnittsnamn skrivs med FUN_18006d200: värdet omges av `"` bara om det innehåller komma. Citattecken i värdet dubblas inte. Ramnamnet skrivs utan citering. | **[kod]** |
| Radslut skrivs som CRLF: efter ramens fält, efter fönstrets geometri, efter fältets FieldType, och efter `}`. En överlagrad mall skrivs utan yttre `{ }` runt ramen. | **[kod]** |

### Fortsättningsramar (ContinuationFrame [9])

Flaggan sätts när mallen genereras från rapportprogrammet. `ZFrame.InitScan` läser ramtaggarna. En tagg räknas som på när värdet är `Y`, `y` eller taggens eget namn. Sedan går generatorn igenom ramarna två gånger och skapar dem med `ZReportTemplate.CreateFrame`:

| Omgång | Ramar som tas med | ContinuationFrame |
|---|---|---|
| Första sidan | alla, utom ramar som har `outonpageoverflow` men inte `outonbreak` | N |
| Fortsättningssidor | bara ramar med `outonpageoverflow` | Y |

Rapportmotorn skickar ramen till jvs01.dll med meddelandet "skapa ram" (FTMMESSAGE 7). jvs01 letar först upp ramen på namn bland kopians ramar, med exakt och skiftlägeskänslig jämförelse. Finns den redan görs den bara till aktuell ram. Andra omgången skapar alltså ingen kopia av en ram som redan skapats i första omgången. **[kod]** Resultatet i mallen blir:

| Taggar på ramen | I mallen |
|---|---|
| varken `outonpageoverflow` eller `outonbreak` | en ram, N |
| `outonpageoverflow` och `outonbreak` | en ram, N (första omgången skapar den, andra återanvänder den) |
| bara `outonpageoverflow` | en ram, Y (skapas bara i andra omgången) |

Två ramar med samma namn i en kopia förekommer inte i korpusen. jvs01 skulle bara hitta den första. **[kod]** uppslaget, korpus

**Flaggan påverkar inte utskriften.** I jvs01.dll lagras den i ramobjektet (offset 0x1B8 i TFrame). Den läses från mallen (`Y` → på), kopieras och skrivs tillbaka, men ingen annan kod läser den. Vid utskrift väljer rapportmotorn ramar på namn (FTMMESSAGE 8). När en ram skrivs styrs av taggarna i rapportprogrammet, inte av mallen. **[kod]** jvs01; [antag] att rapportmotorn inte läser flaggan själv, eftersom namnet inte finns i JvsSvr.dll

## 12. Kvar att reda ut

Inga öppna frågor just nu. De senast lösta (Level, CopyQuestion, dialogtexterna, LF-radslut och heltalen i GenerateField/GenerateWindow) står i §2, §3, §6 och §11.
