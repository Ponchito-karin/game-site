
# Shopping Cart API Endpoints


## `GET /cart`


- **Beschrijving:** Haalt de winkelwagen op van de gebruiker op basis van zijn sessie.
- **Headers / Session:** Vereist een geldige `sessionId` (via middleware).
- **Request body:** _n.v.t._
- **Response:**
  - `200 OK` – Retourneert een array met producten in de winkelwagen.
  - `500 Internal Server Error` – Bij fouten tijdens het ophalen van de data.

---
### Vereisten
- **Session ID** moet beschikbaar zijn via `req.sessionId` (bijvoorbeeld via middleware).
- **Body** moet een geldige `sku` bevatten.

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
- **Headers / Session:** Vereist een geldige `sku` 
- **Request body:** `sku` 
- **Response:**
  - `200 OK` – product toegevoed aan cart
  - `400 Bad Request	` SKU of sessie-ID ontbreekt
  - `500 Internal Server Error` – Fout bij verwerken van verzoek

---

### Vereisten

- **Session ID** moet beschikbaar zijn via `req.sessionId` (bijvoorbeeld via middleware).
- **Body** moet een geldige `sku` bevatten.

---

### Request Body

```json
{
  "sku": "SKU123"
}
