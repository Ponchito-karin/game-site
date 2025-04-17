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

 **Stap 4**\
 Per risico wordt er bepaald wat we hiermee gaan doen door te kiezen uit: accepteren, oplossen, overdragen of stoppen. 
- Risico: Datalek klantgegevens (bijv. door slechte beveiliging frontend): overdragen aan een cyberverzekering, omdat de kans klein is dat de gegevens lekken. Als het zal lekken dan zijn de gevolgen groot. 
- Risico: Software per ongeluk verwijderen (bijv. verkeerde merge of delete): oplossen de kans is groot maar de gevolgen zijn klein, omdat we het zelf kunnen oplossen door de code te herscherijven. De kans is kleiner omdat we hier zelf al preventief aan werken, door middel van branches en merge requests. 


