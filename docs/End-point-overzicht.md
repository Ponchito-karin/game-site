
# Shopping Cart API Endpoints


## GET `/cart`


- **Beschrijving:** Haalt de winkelwagen op van de gebruiker op basis van zijn sessie.
- **Response:**
  - `200 OK` – Retourneert een array met producten in de winkelwagen.
  - `500 Internal Server Error` – Bij fouten tijdens het ophalen van de data.
### Vereisten
- **Session ID** moet beschikbaar zijn via `req.sessionId` (bijvoorbeeld via middleware).
- **Body** -

**Voorbeeld response:**
```json
[
  {
    "sku": "SKU123",
    "title": "Productnaam",
    "price": "49.99 euro",
    "thumbnail": "(URL)"
  }
]
```
---

## POST `/cart/add`

- **Beschrijving:** Voegt een product toe aan de winkelwagen van de gebruiker.
- **Response:**
  - `200 OK` – product toegevoed aan cart
  - `400 Bad Request	` SKU of sessie-ID ontbreekt
  - `500 Internal Server Error` – Fout bij verwerken van verzoek
- **Request body:** `sku` 
---

### Vereisten

- **Session ID** moet beschikbaar zijn via `req.sessionId` (bijvoorbeeld via middleware).
- **Body** moet een geldige `sku` bevatten.

---

**Voorbeeld response:**
```json
[
  {
    "sku": "SKU123",
    "title": "Productnaam",
    "price": "49.99 euro",
    "thumbnail": "(URL)"
  }
]
```

---

## DELETE   `/cart/delete`

- **Beschrijving:** verwijdert een product uit de winkelmand.
- **Response:**
  - `200 OK` – product vewijderd uit cart
  - `400 Bad Request	` SKU of sessie-ID ontbreekt
  - `500 Internal Server Error` – Fout bij verwerken van verzoek
- **Request body:** `sku` 
---

### Vereisten

- **Session ID** moet beschikbaar zijn via `req.sessionId` (bijvoorbeeld via middleware).
- **Body** moet een geldige `sku` bevatten.


---

## post   `/api/payment`

- **Beschrijving:** verwerkt de betaling van producten.
- **Response:**
  - `400 Bad Request	` Ongeldige gegevens
  - `500 Internal Server Error` – server fout bij betaling
- **Request body:** `{
  "currency": "string",
  "value": 0,
  "description": "string",
  "redirectUrl": "string"
}`

---

### Vereisten
- **Body** moet een geldige `currency, value, description en redirectUrl` bevatten.

---

**Voorbeeld response:**
```json
[
 {
  "transactionId": "string"
}
]
```
# GET   `/api/payment/status`

- **Beschrijving:** neemt de status van de betaling.
- **Response:**
  - `400 Bad Request	` OrderId onbreekt
  - `404 not found` – geen transactionId gevonden
  - `404 not found` – geen SessionId gevonden
  - `500 Internal Server Error` – Kon betaalstatus niet ophalen
- **Request body:** `-` 
---

### Vereisten

- **Session ID** moet beschikbaar zijn via `req.coockies[session]`
- **Body** -

**Voorbeeld response:**
```json
[
 {
  "status": "string"
}
]
```


---