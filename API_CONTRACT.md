# Behlam — Backend API Contract

The frontend (`api.js` + `script.js`) is ready to connect to any backend (Node/Express, Python/FastAPI, Go, etc.).

## Configuration
Set `API_BASE_URL` before `api.js` loads in `index.html`, or serve your API under `/api` on the same origin:

```html
<script>
  window.BEHLAM_CONFIG = { API_BASE_URL: 'http://localhost:5000/api' };
</script>
<script src="api.js"></script>
```

---

## Endpoints

### 1. `GET /api/menu`
Returns menu items grouped by category (`biryani`, `kebabs`, `desserts`). If unavailable, the frontend falls back to its built-in menu.

**Response `200 OK`**
```json
{
  "biryani": [
    {
      "id": "mutton-dum",
      "name": "Hyderabadi Mutton Dum",
      "desc": "Tender 100% Halal goat marinated overnight...",
      "price": 480,
      "badge": "Ustad Special",
      "img": "assets/dish-mutton-dum.jpg"
    }
  ],
  "kebabs": [],
  "desserts": []
}
```

### 2. `GET /api/testimonials`
Returns guest testimonials for the Dastarkhwan section.

**Response `200 OK`**
```json
[
  {
    "text": "The moment we broke the atta seal...",
    "author": "Tariq Ahmed",
    "occasion": "Friday Jumma Family Feast"
  }
]
```

### 3. `POST /api/orders`
Submits a customer's Dastarkhwan order from the slide-out drawer.

**Request Body**
```json
{
  "customerName": "Tariq Ahmed",
  "customerPhone": "+91 98765 43210",
  "orderType": "delivery",
  "deliveryAddress": "14 Charminar Lane, Old City",
  "notes": "Extra Mirchi Ka Salan",
  "items": [
    { "id": "mutton-dum", "name": "Hyderabadi Mutton Dum", "price": 480, "qty": 2 }
  ],
  "total": 960
}
```

**Response `201 Created`**
```json
{
  "orderId": "BLM-1042",
  "status": "received",
  "estimatedMinutes": 35
}
```

### 4. `POST /api/newsletter`
Subscribes an email to Friday Jumma Specials & Ramadan Iftar alerts.

**Request Body**
```json
{
  "email": "guest@example.com"
}
```

**Response `201 Created` / `200 OK`**
```json
{
  "subscribed": true,
  "message": "JazakAllah Khair! You are on our Friday Jumma & Eid Feast list."
}
```
