# 🏏 Smart IPL Auction Recommendation System

An AI-powered full-stack web app that helps IPL teams decide **which players to buy** during an auction, based on squad balance rules and purse constraints.

---

## 🖥️ Tech Stack

| Layer      | Technology            |
|------------|-----------------------|
| Frontend   | React.js + Tailwind CSS + Axios |
| Backend    | Node.js + Express.js  |
| Database   | MySQL                 |
| DB Client  | mysql2                |

---

## 📁 Project Structure

```
ipl/
├── frontend/               # React application (port 3000)
│   ├── public/
│   └── src/
│       ├── components/     # Navbar, RoleBadge
│       ├── pages/          # Home, TeamInput, Results, Players
│       └── utils/          # Axios API client
├── backend/                # Express API server (port 5000)
│   ├── config/             # DB pool
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Validation + recommendation engine
│   ├── models/             # DB queries
│   ├── routes/             # API routes
│   └── server.js
├── database.sql            # MySQL schema
├── fetch_players.js        # Player data population script
└── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js ≥ 18
- MySQL Server running locally
- npm

---

### Step 1 — Clone & Install Dependencies

```bash
# Install root dependencies (mysql2, dotenv for fetch_players.js)
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

---

### Step 2 — Configure Environment

Edit `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ipl_auction
```

---

### Step 3 — Setup Database

```bash
mysql -u root -p < database.sql
```

This creates the `ipl_auction` database and the `players` table.

---

### Step 4 — Fetch & Populate IPL Players

```bash
node fetch_players.js
```

This inserts **180+ real IPL players** with roles, base prices, and demand ratings.

Expected output:
```
🏏 IPL Auction Player Fetcher
================================
✅ Connected to MySQL database: ipl_auction
📋 Processing 175 unique players...
✅ Done! 175 players inserted/updated
📊 Total players in DB: 175

📈 Players by role:
   All-rounder: 40
   Batsman: 53
   Bowler: 50
   Wicketkeeper: 15
```

---

### Step 5 — Start Backend

```bash
cd backend
node server.js
```

Backend runs at: **http://localhost:5000**

---

### Step 6 — Start Frontend

```bash
cd frontend
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🎮 How to Use

1. Open **http://localhost:3000**
2. Click **"Start Auction Analysis"**
3. Select your IPL team, enter remaining purse (₹ Crores)
4. Add players already in your squad
5. Click **"Get Auction Recommendations"**
6. View missing roles + top recommended players with predicted prices

---

## 🧠 Recommendation Engine

### Squad Balance Rule

Every team must have:
| Role          | Count |
|---------------|-------|
| Wicketkeeper  | 1     |
| Batsman       | 3     |
| Bowler        | 3     |
| All-rounder   | 4     |

### Price Prediction Formula

```
predicted_price = base_price × demand_rating
```

### Base Prices

| Category      | Base Price |
|---------------|-----------|
| Top Batsmen   | ₹2 Cr     |
| Wicketkeepers | ₹2 Cr     |
| Fast Bowlers  | ₹2 Cr     |
| Spinners      | ₹1 Cr     |
| All-rounders  | ₹2 Cr     |

---

## 🔌 API Endpoints

| Method | Route               | Description                        |
|--------|---------------------|------------------------------------|
| GET    | `/api/players`      | Get all players                    |
| POST   | `/api/analyze-team` | Analyze current squad composition  |
| POST   | `/api/recommend-players` | Get player recommendations    |

### Example Request — `/api/recommend-players`

```json
{
  "teamName": "Mumbai Indians",
  "purse": 15,
  "players": ["Rohit Sharma", "Suryakumar Yadav", "Ishan Kishan", "Hardik Pandya"]
}
```

### Example Response

```json
{
  "success": true,
  "teamName": "Mumbai Indians",
  "originalPurse": 15,
  "totalSpend": 8.5,
  "remainingPurse": 6.5,
  "missingRoles": ["Batsman", "Bowler", "All-rounder"],
  "recommendations": [
    {
      "role": "Bowler",
      "need": 3,
      "recommended": [
        {
          "name": "Jasprit Bumrah",
          "role": "Bowler",
          "base_price": 2,
          "demand_rating": 4.9,
          "predicted_price": 9.8
        }
      ]
    }
  ]
}
```

---

## 🐛 Troubleshooting

| Issue | Fix |
|-------|-----|
| `ER_ACCESS_DENIED_ERROR` | Check `DB_PASSWORD` in `backend/.env` |
| `ER_BAD_DB_ERROR` | Run `mysql -u root -p < database.sql` first |
| Frontend blank / CORS error | Ensure backend is running on port 5000 |
| `Cannot GET /api/players` → empty | Run `node fetch_players.js` to populate DB |

---

## 📜 License

MIT — Free to use and extend.
