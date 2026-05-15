# MongoDB Connection Checklist

## ✅ Files Created/Modified

- ✅ **`.env`** - MongoDB connection string and server config
- ✅ **`db.js`** - MongoDB connection and Mongoose schemas
- ✅ **`index.js`** - Updated to use MongoDB for alerts (async operations)

## 🚀 Quick Start

### 1. **Start MongoDB Server**

**Windows:**
```powershell
# Option A: Start from Windows Services
# Press Win + R → services.msc → Find "MongoDB Server" → Start

# Option B: Start manually (if MongoDB is installed)
mongod
```

**macOS/Linux:**
```bash
mongod
```

### 2. **Verify MongoDB is Running**
```bash
# Should show MongoDB listening on port 27017
netstat -an | grep 27017  (macOS/Linux)
netstat -an | findstr 27017  (Windows)
```

### 3. **Start the Server**
```bash
cd server
npm run dev
```

**Expected Output:**
```
✅ Connected to MongoDB successfully!
🚀 SmartEnergy Server running on http://localhost:5000
📡 WebSocket ready for real-time connections
```

### 4. **Test the Connection**
```bash
curl http://localhost:5000/alerts
```

Should return an empty array `[]` on first run.

## 🔧 Configuration

Edit `server/.env` to customize:
```
MONGODB_URI=mongodb://localhost:27017/smartenergy  # Connection string
PORT=5000                                           # Server port
NODE_ENV=development                                # Environment
```

### For Remote/Cloud MongoDB:
If using MongoDB Atlas or remote server:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smartenergy
```

## 📊 MongoDB Collections

Your database will have:
- **alerts** - Stores all system alerts (30-day retention)
- **energydatas** - Stores power readings (90-day retention)  
- **devicestates** - Tracks device on/off state

## 🛠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB not running. Start it first. |
| `EADDRINUSE :::5000` | Change PORT in `.env` to avoid conflicts. |
| Firewall blocks port 27017 | Allow MongoDB through firewall settings. |
| Can't connect to remote MongoDB | Verify connection string in `.env` |

## 📖 Full Setup Guide

For detailed instructions, see: `server/MONGODB_SETUP.md`

---

**✨ Your project is now MongoDB-ready!**
