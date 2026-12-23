# Food Ordering Frontend

React 18 + Vite + Bootstrap frontend for the Food Ordering microservices project.

## Run

1. Install Node.js (18 or newer).
2. Open this folder in VS Code / IntelliJ.
3. In terminal:

```bash
npm install
npm run dev
```

4. Open http://localhost:5173

## Backend connection

The app sends requests through the API Gateway at `http://localhost:8080`.

Create `.env` from `.env.example` if you want to change the gateway URL:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Restart Vite after changing `.env`.

## Expected API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/users/register` | Register |
| POST | `/api/users/login` | Login; response should include `token` |
| GET | `/api/users/me` | Current profile; requires Bearer token |
| GET | `/api/restaurants` | Restaurant list |
| GET | `/api/foods` | Food list |
| GET | `/api/orders/my` | Current user's orders |
| POST | `/api/orders` | Create order |
| POST | `/api/payments` | Process non-COD payment |

The first three user endpoints match the User Service routes previously configured. Restaurant, Food, Order and Payment endpoints are assumed by this frontend. If your controllers use different paths or JSON field names, update `src/api.js` and the `placeOrder()` payload in `src/App.jsx`.

## Expected data

Login response example:

```json
{
  "token": "your-jwt-token",
  "user": {
    "name": "Customer",
    "email": "customer@example.com",
    "role": "CUSTOMER"
  }
}
```

Restaurant fields used when available: `id`, `name`, `cuisine`, `rating`, `deliveryTime`, `image`.

Food fields used when available: `id`, `name`, `description`, `price`, `category`, `image`.

Order creation request currently sends:

```json
{
  "items": [
    { "foodId": 101, "quantity": 2 }
  ],
  "deliveryAddress": "Door no, street, city, PIN",
  "totalAmount": 470,
  "paymentMethod": "COD"
}
```

Demo restaurants and food cards are shown if the Restaurant/Food endpoints are not yet available. Authentication and order actions still require the backend services.

## CORS

Browser calls go to the Gateway (`8080`), so configure CORS on the API Gateway to allow:

- Origin: `http://localhost:5173`
- Methods: `GET, POST, PUT, DELETE, OPTIONS`
- Headers: `Authorization, Content-Type`

For JWT requests, allow the `Authorization` header. Do not use `*` as allowed origin together with credentials.
