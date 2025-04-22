# Stakeholder Analyse

## Inhoud
1. Risico Analyse - Chaimae en Karin
  - SWOT-analyse
  - 4-stappenplan uitwerken

2. Identificeren van stakeholders - Judith
 - Desk research
 - Field research

3. Prioteren van stakeholders - Shivanio en Ayden
 - Stakeholder Mapping / Stakeholder Matrix

 ## Risico Analyse
 ### SWOT-analyse team 4
 Hieronder hebben wij een SWOT-analyse gemaakt van ons team. Wij zijn team 4. Wij hebben onze Sterktes en Zwaktes binnen het team besproken en ingevuld in de template. Daarnaast hebben wij ook de externe factoren besproken. Aan de hand van deze SWOT-analyse hebben wij het vier-stappenplan gemaakt.\
![SWOT analyse](afbeeldingen/SWOT-analyse.png)

### Vier-stappenplan
 **Stap 1**\
Als team vinden we de klantgegevens belangrijk om hiermee verantwoord mee om te gaan en deze goed te bewaren. Daarnaast vinden we onze code waardevol en willen we deze goed beschermen door de frontend en backend te ondescheiden, zodat gegevens beschermd blijven.

 **Stap 2**\
 De volgende kroonjuwelen zijn er in ons project:
 - Klantgegevens en betaling: Door Chaimae is er een onderzoek gestart omtrent het AVG daar komt deze informatie vandaan. De bronnen die Chaimae heeft gebruikt wordt naar verwezen in de bronvermelding.
  Door middel van encryptie kunnen de gegevens versleuteld opgeslagen worden. Dit resulteert in een reeks met onleesbare tekens in plaats van de originele invoer (Verstrekken van Persoonsgegevens, z.d.). Encryptie kan toegevoegd worden door dit handmatig te doen in de back end voordat de gegevens in de database komen dan kan er bijvoorbeeld een SHA (security hash algorithm) gebruikt worden. Dit zorgt ervoor dat er een reeks wordt gemaakt van 64 karakters (Gurukul, 2024). Dit kan bijvoorbeeld gedaan worden door createHash te importeren van de crypto-module. Dit kan in het project worden gebruikt omdat het standaard in node.js zit (Crypto | Node.js v23.11.0 Documentation, z.d.). Het opslaan van persoonsgegevens in de frontend wordt in de praktijk als onveilig beschouwd, omdat front-end code toegankelijk is voor gebruikers via de browser. Daarom worden gevoelige gegevens enkel in de backend opgeslagen. Dit verhelpen we door met webcomponents te werken. Op deze manier staan er geen gevoelige gegevens in de front-end. 
 - Software: Als beginnend team zijn er wat risico's bijvoorbeeld software perongelijk verwijderen. Dit proberen we te voorkomen door in branches te werken. We hebben namelijk een testbranch en main branch. Daarnaast worden er aparte branches gemaakt per feature en wordt dit pas in de testbranch gepusht met behulp van een merge request. Op deze manier proberen we crashes en software die kwijtraakt te voorkomen. Bovendien wordt de logica gezet in de backend, zodat niet iedereen erop kan inkijken. 
 **Stap 3**\
 Een laag risico is 1 een medium risico 2 en een hoog risico 3.
- Risico: Datalek klantgegevens (bijv. door slechte beveiliging frontend)
Gevolg: Boetes vanwege schending AVG, verlies van vertrouwen van klanten.
Kans: Middelgroot – kan gebeuren bij onervarenheid of verkeerde opslag.
Impact: Hoog – klantgegevens zijn gevoelig, reputatieschade en juridische gevolgen.
Beoordeling: Kans: Medium, Gevolg: Hoog
risico= 2 x 3 = 6 dus Hoog.

- Risico: Software per ongeluk verwijderen (bijv. verkeerde merge of delete)
Gevolg: Tijdverlies, frustratie team, opnieuw moeten bouwen.
Kans: Medium – We zijn beginnende programeurs dus het kan zijn dat we perongeluk iets verwijderen.
Impact: Middel – kost tijd, maar geen blijvende schade.
Beoordeling: Kans: Medium, Gevolg: Medium
risico= 2 x 2 = 4 dus Medium.

![Prioteren van stakeholders](afbeeldingen/Prioterenvanstakeholders.png)

 **Stap 4**\
 Per risico wordt er bepaald wat we hiermee gaan doen door te kiezen uit: accepteren, oplossen, overdragen of stoppen. 
- Risico: Datalek klantgegevens (bijv. door slechte beveiliging frontend): overdragen aan een cyberverzekering, omdat de kans klein is dat de gegevens lekken. Als het zal lekken dan zijn de gevolgen groot. 
- Risico: Software per ongeluk verwijderen (bijv. verkeerde merge of delete): oplossen de kans is groot maar de gevolgen zijn klein, omdat we het zelf kunnen oplossen door de code te herscherijven. De kans is kleiner omdat we hier zelf al preventief aan werken, door middel van branches en merge requests. 


 1. *Wie zijn de beoogde gebruikers van het product?*

**Desk research:**

Uit analyse van vergelijkbare webshops (zoals Steam, GOG, en Epic Games Store), blijkt dat de primaire gebruikers bestaan uit:

- Gamers die digitale games kopen.
- Casual gebruikers die af en toe een game aanschaffen.
- Power users die op zoek zijn naar promoties, reviews en communityfeatures.

**Field research:**

Interviews met potentiële gebruikers uit verschillende leeftijdsgroepen (bijvoorbeeld jongeren 16–25 en volwassenen 25–40) bevestigen dat ze snelle laadtijden, veilige betaling en een breed aanbod belangrijk vinden.

Conclusie: De gebruikers zijn vooral jonge volwassenen en tieners met interesse in gaming.

2. *In welke doelgroepen/persona’s zijn deze gebruikers onder te verdelen?*

**Desk research:**

Op basis van marktonderzoeken zijn de volgende persona’s te onderscheiden:

- Hardcore gamers: kopen meerdere games per maand, zoeken geavanceerde zoekfuncties.
- Casual gamers: kopen af en toe een game, gevoelig voor aanbiedingen.
- Ouders: kopen games voor kinderen, letten op leeftijdsclassificatie.
- Collectors: zijn geïnteresseerd in zeldzame of klassieke titels.

**Field research:**

Door enquêtes is gebleken dat gebruikers ook veel waarde hechten aan klantbeoordelingen, gebruiksgemak van de site en platformonafhankelijke toegang.

3. *Wie is/zijn de beoogde koper(s) van het product? Verschilt dit tussen bedrijven en individuele gebruikers?*

**Desk research:**

Gamingwebshops richten zich primair op individuele consumenten. B2B-verkoop (Business to Business) komt zelden voor, tenzij het gaat om licenties aan bijvoorbeeld internetcafés of gamewinkels.

**Field research:**

Uit gesprekken met studenten en hobbyisten blijkt dat zij individueel aankopen doen. Bedrijven geven aan slechts in uitzonderlijke gevallen (events of bundels) interesse te hebben.

4. *Wie kan het product gebruiken voor ongeplande of kwaadaardige doelstellingen?*

**Desk research:**

- Hackers: die toegang proberen te krijgen tot gebruikersdata of betaalinformatie.
- Piraten/copyrightschenders: kunnen proberen games zonder licentie te downloaden.
- Scammers: proberen nep-aanbiedingen te integreren of accounts te kapen.

**Field research:**

Beveiligingsspecialisten en IT-architecten bevestigen dat tweefactorauthenticatie (2FA) en encryptie noodzakelijk zijn voor bescherming.

5. *Wie/wat kan nog meer worden geraakt door dit product die niet direct betrokken zijn?*

**Desk research:**

- Concurrenten: marktverzadiging kan effect hebben op prijsstrategieën.
- Ouders van jonge gebruikers: kunnen bezorgd zijn over content of kosten.
- Lokale wetgeving/autoriteiten: zoals toezichthouders op jeugd- en gokverslaving.

**Field research:**

Interviews met ouders wijzen op het belang van ouderlijk toezicht en leeftijdsgrenzen. Toezichthouders benadrukken transparantie in dataopslag en aankoopgedrag.

6. *Als het product in de toekomst grootschalig wordt gebruikt, wie/wat zijn dan de stakeholders?*

**Desk research:**

- Toekomstige generaties van gebruikers: verwachten moderne UX, mobiele ondersteuning, en duurzaamheid.
- Overheden: bij grootschalige omzet zijn fiscale regelgeving, privacywetgeving en consumentenrechten van belang.

**Field research:**

Feedback van beleidsadviseurs en compliance officers wijst op noodzaak voor schaalbare infrastructuur en duidelijke AVG-documentatie.

7. *Wie maken het product?*

**Desk research:**

- Ontwikkelaars (TypeScript, backend en frontend)
- UX/UI designers
- Testers
- Business analist

**Field research:**

Binnen ons projectteam.

8. *Wie beslissen over het maken van het product?*

**Desk research:**

- Product Owner

**Field research:**

Interne gesprekken met het projectteam laten zien dat wij als verantwoordelijke studenten een adviserende en uitvoerende rol hebben, terwijl de PO als begeleidende docent/investeerder ook beslist.

9. *Wie moeten geïnformeerd worden over/betrokken worden bij het maken van het product?*

**Desk research:**

- Andere ontwikkelaars
- Beheerders van de hostingomgeving
- Security-specialisten
- Investeerders of subsidiegevers

**Field research:**

Feedbackmomenten met mentoren kunnen waardevolle inzichten opleveren over verwachtingen en prestaties.

10. *Wie zijn de leveranciers van middelen die nodig zijn om het product te maken?*

**Desk research:**

- Hostingproviders
- Betaalsystemen
- Licentiegevers

**Field research:**

Gesprekken met technische partners of leveranciers geven inzicht in ondersteuning, integratie en SLA’s.

11. *Wie zijn stakeholders die het product niet willen of kunnen gebruiken?*

**Desk research:**

- Technologisch minder vaardige gebruikers
- Gebruikers zonder toegang tot digitale betaalmethoden
- Mensen die fysiek games willen kopen

**Field research:**

Enquêtes wijzen uit dat sommige gebruikers fysieke winkels nog verkiezen, bijvoorbeeld vanwege persoonlijk contact of tweedehandsaanbod.

 Een laag risico is 1 een medium risico 2 en een hoog risico 3.
- Risico: Datalek klantgegevens (bijv. door slechte beveiliging frontend)
Gevolg: Boetes vanwege schending AVG, verlies van vertrouwen van klanten.
Kans: Middelgroot – kan gebeuren bij onervarenheid of verkeerde opslag.
Impact: Hoog – klantgegevens zijn gevoelig, reputatieschade en juridische gevolgen.
Beoordeling: Kans: Medium, Gevolg: Hoog
risico= 2 x 3 = 6 dus Hoog.

- Risico: Software per ongeluk verwijderen (bijv. verkeerde merge of delete)
Gevolg: Tijdverlies, frustratie team, opnieuw moeten bouwen.
Kans: Medium – We zijn beginnende programeurs dus het kan zijn dat we perongeluk iets verwijderen.
Impact: Middel – kost tijd, maar geen blijvende schade.
Beoordeling: Kans: Medium, Gevolg: Medium
risico= 2 x 2 = 4 dus Medium.

