# Shopify Batch Manager

## Projektbeskrivning

Shopify Batch Manager är ett administrationsverktyg utvecklat för Shopify med Hydrogen, React och GraphQL.

Syftet med projektet är att förenkla produktadministrationen genom att låta administratörer uppdatera priser på flera produkter samtidigt istället för att manuellt redigera produkter en och en. För att säkerställa spårbarhet loggas varje genomförd operation och kan granskas via en separat loggsida.

Projektet utvecklades som en del av kursen inom e-handelsutveckling med fokus på att skapa affärsnytta genom automatisering, effektivisering av administrativa arbetsuppgifter och datadriven analys.

---

## Funktionalitet

### Batchuppdatering av priser

Administratören kan:

- Välja en eller flera produkter
- Ange en procentuell prisförändring
- Höja eller sänka priser för flera produkter samtidigt
- Uppdatera priserna direkt i Shopify via Admin API

### Loggning

Alla batchuppdateringar loggas automatiskt.

Varje logg innehåller:

- Tidpunkt
- Prisförändring (%)
- Antal uppdaterade produkter
- Detaljer om genomförda prisändringar

### Loggsida

Alla loggar kan granskas på en separat administrativ sida:

/admin/logs

### Analytics

Projektet använder Google Tag Manager (GTM) tillsammans med Google Analytics 4 (GA4).

Analytics används för att:

- Spåra sidvisningar
- Samla in besöksdata
- Analysera användarbeteende
- Ge möjlighet att utöka spårningen med e-handelshändelser i framtiden

Google Analytics är implementerat genom Google Tag Manager enligt kursens kravspecifikation.

---

## Tekniker

### Frontend

- React
- React Router
- Shopify Hydrogen

### Backend

- Shopify Admin API
- Shopify Storefront API
- GraphQL

### Data och loggning

- Shopify Metaobjects

### Analytics

- Google Tag Manager (GTM)
- Google Analytics 4 (GA4)

### Versionshantering

- Git
- GitHub

---


## Administrationssidor

### Produktadministration

/admin/products

Funktioner:

- Lista produkter från Shopify
- Markera flera produkter
- Ange procentuell prisförändring
- Batchuppdatera priser

### Logghistorik

/admin/logs

Funktioner:

- Visa samtliga utförda prisuppdateringar
- Visa tidpunkt för operationer
- Visa antal uppdaterade produkter
- Visa detaljer för varje uppdatering

---

## API-integration

Projektet använder Shopify Admin API för att:

- Hämta produkter
- Hämta produktvarianter
- Uppdatera produktpriser
- Skapa loggposter i Shopify Metaobjects

Exempel på Shopify-funktioner som används:

productVariantsBulkUpdate
metaobjectCreate


---

## Analyticsimplementation

Google Tag Manager installeras globalt i Hydrogen-applikationen.

Google Analytics 4 är anslutet via GTM och används för att registrera:

- Sidvisningar
- Användaraktivitet
- Realtidsbesökare

Implementationen verifierades genom:

Google Tag Assistant
Google Analytics Realtime Reports


---

## Affärsnytta

Den utvecklade funktionaliteten minskar den tid som krävs för produktadministration.

Istället för att öppna och uppdatera varje produkt individuellt kan administratören:

Välja flera produkter
↓
Ange prisjustering
↓
Uppdatera alla produkter samtidigt

Detta minskar risken för manuella fel och effektiviserar arbetet vid exempelvis:

- Kampanjer
- Reor
- Prisjusteringar från leverantörer
- Säsongsförändringar

Loggningen bidrar dessutom till spårbarhet och möjlighet att följa upp genomförda ändringar.

---

## Status

### Grundkrav (G)

- [x] Shopify installerat och konfigurerat
- [x] Produkter administreras i Shopify Admin
- [x] Hydrogen storefront utvecklad
- [x] API-integration implementerad
- [x] Google Analytics implementerat via Google Tag Manager
- [x] Deployment

### Utökade krav (VG)

- [x] Batchfunktion för prisuppdateringar
- [x] Administratören kan välja vilka produkter som ska justeras
- [x] Administratören kan ange hur priser ska justeras
- [x] Loggning av alla utförda operationer
- [x] Loggsida på egen URL

---

## Författare

Anass Fahsi

Kurs: E-handelsutveckling
Projekt: Shopify Batch Manager