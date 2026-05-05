# 🚗 Pak Motors Backend

**Node.js + Express.js + MongoDB** backend for Pak Motors Frontend.

---

## 📦 Installation (Setup karna)

### Step 1: Dependencies install karein
```bash
cd pak-motors-backend
npm install
```

### Step 2: MongoDB install/check karein
- MongoDB Compass download: https://www.mongodb.com/try/download/compass
- Ya MongoDB Community Server: https://www.mongodb.com/try/download/community
- Default port 27017 pe chale - kuch change karne ki zaroorat nahi

### Step 3: .env file check karein
`.env` file mein yeh settings hain:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/pak-motors
JWT_SECRET=pak_motors_super_secret_jwt_key_2024
NODE_ENV=development
```

### Step 4: Server start karein
```bash
# Development mode (auto-restart)
npm run dev

# Ya production mode
npm start
```

### Step 5: Frontend mein URL update karein
`src/config/api.ts` mein uncomment karein:
```typescript
const baseURL = 'http://localhost:3000/'
// comment out karein: const baseURL = 'https://pak-motors-backend-production.up.railway.app/';
```

---

## 🔗 API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/register` | Register karo |
| POST | `/api/auth/verify-otp` | OTP verify karo |
| POST | `/api/auth/login` | Login karo |

> **Dev Mode**: OTP console mein print hoga - email ki zaroorat nahi!

### Persons (Buyers/Witnesses)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/persons` | Person banao |
| GET | `/api/persons` | Saare persons |
| GET | `/api/persons/:id` | Ek person |
| PUT | `/api/persons/:id` | Update karo |
| DELETE | `/api/persons/:id` | Delete karo |
| POST | `/api/persons/update-credit` | Credit update |

### Companies
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/companies` | Company banao |
| GET | `/api/companies` | Saari companies |
| PUT | `/api/companies/:id` | Update karo |
| DELETE | `/api/companies/:id` | Delete karo |

### Car Models
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/models` | Model banao |
| GET | `/api/models` | Saare models |
| PUT | `/api/models/:id` | Update karo |
| DELETE | `/api/models/:id` | Delete karo |

### Purchases (Gaadi khareedna)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/purchases` | Purchase banao |
| GET | `/api/purchases` | Saari purchases |
| GET | `/api/purchases/:id` | Ek purchase |
| PUT | `/api/purchases/:id` | Update karo |
| DELETE | `/api/purchases/:id` | Delete karo |

### Sales (Gaadi bechna)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/sales` | Sale banao |
| GET | `/api/sales` | Saari sales |
| GET | `/api/sales/:id` | Ek sale |
| PUT | `/api/sales/:id` | Update karo |
| DELETE | `/api/sales/:id` | Delete karo |

### Payment (Wallet/Bank)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/payment/banks` | Banks dekho |
| POST | `/api/payment/banks` | Bank banao |
| DELETE | `/api/payment/banks/:id` | Bank delete |
| GET | `/api/payment/pocket-cash` | Pocket cash |
| POST | `/api/payment/cash-in-out` | Cash transaction |
| GET | `/api/payment/history` | Transaction history |

---

## 🗄️ MongoDB Compass mein Data Dekhna

1. MongoDB Compass kholo
2. Connect karein: `mongodb://localhost:27017`
3. **pak-motors** database select karein
4. Collections:
   - `users` - Logged in users
   - `persons` - Buyers & witnesses
   - `companies` - Car companies
   - `carmodels` - Car models
   - `purchases` - Gaadi khareedne ki records
   - `sales` - Gaadi bechne ki records
   - `bankaccounts` - Bank accounts
   - `pocketcashaccounts` - Pocket cash
   - `transactions` - Transaction history
   - `credithistories` - Credit history

---

## 🛠️ Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Compass se dekhein)
- **ODM**: Mongoose
- **Auth**: JWT (JSON Web Tokens)
- **Password**: bcryptjs
