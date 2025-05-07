# Endpoint overzicht

## 1. GET /session

**Doel:**

Haalt sessie-informatie op gebaseerd op de session-id in de cookie of header.

**Wat doet het endpoint?**

Controleert of een geldige sessie bestaat en retourneert bij succes het userId.

**Ontvangt:**

- cookies met een session-id.

**Retourneert:**

Op succes (HTTP Status Code: 200 OK) Valid session gevonden. Retourneert de sessie details.

{

  "success": true,

  "message": "Session retrieved successfully.",

  "session": {

    "sessionId": "string",

    "userId": number
    
  }
}

Bij ongeldige/ontbrekende sessie (HTTP Status Code: 401 Unauthorized) Geen sessie-id gevonden of de sessie is ongeldig/verlopen.

{

  "success": false,

  "message": "Invalid or missing session."

}

Bij interne serverfout (HTTP Status Code: 500 Internal Server Error) Er is een onverwachte fout opgetreden op de server.

{

  "success": false,

  "message": "Internal server error while fetching session."

}

**Type:**
GET

## 1. GET /user

**Doel:**

Haalt de gebruikersinformatie op van de ingelogde gebruiker.

**Wat doet het endpoint?**

Zoekt op basis van de sessie de userId op en haalt de bijbehorende gebruikersgegevens op.

**Ontvangt:**

- cookies met session-id.

**Retourneert:**

Op succes (HTTP Status Code: 200 OK) Gebruikersprofiel succesvol opgehaald.

Een User object:

{

  "success": true,

  "customerId": number,

  "message": "User profile retrieved successfully.",

  "user": {

    "customerId": number,

    "firstName": "string",

    "lastName": "string",

    "email": "string",

    "countryName": "string"

  }
}

Bij ongeldige/ontbrekende sessie (HTTP Status Code: 401 Unauthorized) Geen sessie-id gevonden of de sessie is ongeldig/verlopen.

{

  "success": false,

  "message": "Invalid or missing session."

}

Bij interne serverfout (HTTP Status Code: 500 Internal Server Error) Er is een onverwachte fout opgetreden op de server.

{

  "success": false,

  "message": "Internal server error while fetching user."

}

**Type:**
GET

## 3. PUT /user

**Doel**:

Update de gebruikersinformatie van de ingelogde gebruiker.

**Wat doet het endpoint?**

Valideert de sessie, ontvangt de nieuwe gebruikersdata en werkt deze bij in de database.

**Ontvangt:**

Request body (JSON):

{

  "customerId": number,

  "firstName": "string",

  "lastName": "string",

  "email": "string",

  "countryName": "string"

}

**Retourneert:**

Op succes (HTTP Status Code: 200 OK) Profiel succesvol bijgewerkt. Retourneert het bijgewerkte profiel.

{

  "message": "Profile updated successfully.",

  "user": {

    "customerId": number,

    "firstName": "string",

    "lastName": "string",

    "email": "string",

    "countryName": "string"

  }
}

Bij ongeldige/ontbrekende sessie (HTTP Status Code: 401 Unauthorized) Geen sessie-id gevonden of de sessie is ongeldig/verlopen.

{

  "success": false,

  "message": "Invalid or missing session."

}

Bij ongeldige input data (HTTP Status Code: 400 Bad Request) De meegestuurde data voldoet niet aan de validatie-eisen (bv. ongeldig e-mailformaat, ontbrekend verplicht veld indien van toepassing).

{

  "success": false,

  "message": "Invalid input data.",

  "errors": [

    { "field": "firstName", "message": "first name is required." }

    { "field": "lastName", "message": "last name is required." }

    { "field": "email", "message": "Invalid email format." },

    { "field": "countryName", "message": "Country name is required." }

  ]
}

Bij interne serverfout (HTTP Status Code: 500 Internal Server Error) Er is een onverwachte fout opgetreden op de server.

{

  "success": false,

  "message": "Internal server error while updating profile."

}

**Type:**
PUT

## POST /register

**Doel:**

Registreert een nieuwe gebruiker.

**Wat doet het endpoint?**

Verwerkt gebruikersgegevens die via het registratieformulier zijn aangeleverd, maakt een nieuwe gebruiker aan in de database en start een sessie.

**Ontvangt:**

Request body (JSON):

export type RegisterRequest = {

    firstName: string;

    lastName: string;

    email: string;

    password: string;

    countryName: string;

    postcode: string;

    city: string;

    street_name: string;

    street_number: string;

};

**Retourneert:**

Op succes (HTTP Status Code: 201 Created).Gebruiker is succesvol geregistreerd en een sessie is aangemaakt.

{

  "success": true,

  "customerId": 123,

  "message": "User registered successfully."

}

Bij fout tijdens registratie (HTTP Status Code: 400 Bad Request)
Bijvoorbeeld wanneer verplichte velden ontbreken of de gebruiker al bestaat.

{

  "success": false,

  "message": "Email address already in use."

}

Bij fout tijdens sessie-aanmaak (HTTP Status Code: 500 Internal Server Error)
De registratie is gelukt, maar het aanmaken van de sessie is mislukt.

{

  "success": false,

  "message": "Registration succeeded, but session creation failed."

}

**Type:**
POST

## GET /products

**Doel:**

Haalt productgegevens op.

**Wat doet het endpoint?**

Verzamelt en retourneert een lijst van alle beschikbare producten uit de productendatabase.

**Ontvangt:**

Geen input vereist in body of parameters.

**Retourneert:**

Op succes (HTTP Status Code: 200 OK). Een lijst van productobjecten:

export interface Product {

    SKU: string;

    title: string;

    thumbnail: string;

    images: string[];

    description_md: string;

    description_html: string;

    url: string;

    authors: string[];

    tags: string[];

    price: number;

    Reviews?: [];

}

Bij interne serverfout (HTTP Status Code: 500 Internal Server Error)
Producten konden niet worden opgehaald vanwege een technische fout.

{

  "error": "*Could not fetch products*"

}

**Type:**
GET

## POST /login

**Doel:**

Verifieert gebruikersgegevens en start een nieuwe sessie.

**Wat doet het endpoint?**

Ontvangt inloggegevens (e-mailadres en wachtwoord), valideert deze en maakt bij een geldige combinatie een nieuwe sessie aan. De sessie wordt opgeslagen via een cookie.

**Ontvangt:**

Request body (JSON):

{

  "email": "string",

  "password": "string"

}

Retourneert:

Op succes (HTTP Status Code: 200 OK). Gebruiker is succesvol ingelogd, sessiecookie wordt geplaatst.

{

  "userId": 123

}

Bij ontbrekende velden (HTTP Status Code: 400 Bad Request)

{

  "error": "*Email en wachtwoord zijn verplicht.*"

}

Bij ongeldige inloggegevens (HTTP Status Code: 401 Unauthorized)

{

  "error": "*Ongeldige inloggegevens.*"

}

Bij interne serverfout (HTTP Status Code: 500 Internal Server Error)

{

  "error": "*Er is een fout opgetreden bij het inloggen.*"

}

**Type:**
POST

## POST /cart/add

**Doel:**

Voegt een product toe aan de winkelwagen van de gebruiker.

**Wat doet het endpoint?**

Ontvangt een sku van het toe te voegen product en koppelt dit aan de sessie van de gebruiker. De sessie moet geldig zijn.

**Ontvangt:**

Request body (JSON):

{

  "sku": "product-sku"

}

- Vereist actieve sessie (middels cookie of sessionId op req object).

**Retourneert:**

Op succes (HTTP Status Code: 200 OK). Product succesvol toegevoegd.

{

"sku": LSG-baaxooniidii11

}

Bij ontbrekende SKU of sessie (HTTP Status Code: 400 Bad Request)

{

"error":"*SKU of session ID ontbreekt*"

}

Bij interne serverfout (HTTP Status Code: 500 Internal Server Error)

{

"error":"*Interne fout bij toevoegen aan winkelwagen: [error message]*"

}

**Type:**
POST

## GET /cart

**Doel:**

Haalt de inhoud van de winkelwagen op voor de ingelogde gebruiker.

**Wat doet het endpoint?**

Valideert de sessie en retourneert de lijst van toegevoegde producten in de winkelwagen.

**Ontvangt:**

Vereist actieve sessie (middels cookie of sessionId op req object).

**Retourneert:**

Op succes (HTTP Status Code: 200 OK). Lijst van producten in winkelwagen.

[
  {

    "sku": "product-001",

    "title": "Voorbeeldtitel",

    "price": 19.99

  },
  {

    "sku": "product-002",

    "title": "Andere titel",

    "price": 29.99
    
  }
]

Bij interne serverfout (HTTP Status Code: 500 Internal Server Error)

{

"error": "*Fout bij ophalen winkelwagen*"

}

**Type:**
GET
