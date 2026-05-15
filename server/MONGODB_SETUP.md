# MongoDB Setup Guide for SmartEnergy Project

## Prerequisites
- MongoDB Server installed on your system
- Node.js and npm installed

## Step 1: Verify MongoDB is Running

### On Windows:
```powershell
# Check if MongoDB is running (on port 27017)
netstat -an | findstr 27017

# If not running, start MongoDB from Services:
# 1. Press Win + R
# 2. Type services.msc
# 3. Find "MongoDB Server" and click "Start"

# OR run mongod manually:
mongod
```

### On macOS/Linux:
```bash
# Check if MongoDB is running
ps aux | grep mongod

# If not running, start it:
mongod --dbpath /path/to/your/db
```

## Step 2: Test MongoDB Connection

Open a terminal and connect using mongo shell:
```bash
# Test connection (should succeed without errors)
mongosh
```

If you see a connection established message, MongoDB is working! You can type `exit` to quit.

## Step 3: Verify Environment Configuration

The `.env` file in the `server/` folder is already configured:
```
MONGODB_URI=mongodb://localhost:27017/smartenergy
PORT=5000
NODE_ENV=development
```

**For custom MongoDB setups:**
- If MongoDB is on a different port: `mongodb://localhost:YOUR_PORT/smartenergy`
- If using authentication: `mongodb://username:password@localhost:27017/smartenergy`
- If remote MongoDB: `mongodb://your-host:27017/smartenergy`

## Step 4: Install Dependencies

```bash
cd server
npm install
```

All dependencies including `mongoose` are already listed in `package.json`.

## Step 5: Start the Server

```bash
# Development mode with auto-reload
npm run dev

# OR production mode
npm start
```

### Expected Output:
```
✅ Connected to MongoDB successfully!

🚀 SmartEnergy Server running on http://localhost:5000
📡 WebSocket ready for real-time connections
```

## Step 6: Test the Connection

Open a browser or use curl to test:

```bash
# Test server health
curl http://localhost:5000/

# Get alerts (will be empty initially, stored in MongoDB)
curl http://localhost:5000/alerts

# Get live energy data
curl http://localhost:5000/live

# Get analytics
curl http://localhost:5000/analytics
```

You should receive JSON responses from these endpoints.

## Database Collections

Your MongoDB instance will automatically create these collections:

1. **alerts** - Stores system alerts (auto-deletes after 30 days)
2. **energydatas** - Stores energy readings (auto-deletes after 90 days)
3. **devicestates** - Stores device on/off states

## Troubleshooting

### Error: "connect ECONNREFUSED 127.0.0.1:27017"
- MongoDB server is not running. Check Step 1 again.

### Error: "EADDRINUSE :::5000"
- Port 5000 is already in use. Change PORT in `.env` file.

### Error: "Timeout connecting to MongoDB"
- Check firewall/antivirus isn't blocking port 27017
- Verify MongoDB configuration: `mongod.conf` has `bindIp: 127.0.0.1`

### Alerts not showing in MongoDB
- Make sure server is connected (check console for "✅ Connected to MongoDB")
- Trigger an alert by running the simulator

## Connecting with MongoDB Compass

MongoDB Compass is a GUI for managing your database:

1. Download: https://www.mongodb.com/products/compass
2. Connection String: `mongodb://localhost:27017`
3. Click "Connect"
4. Navigate to `smartenergy` database to view collections

## Next Steps

- The server now persists alerts in MongoDB instead of in-memory
- Energy data can be logged to MongoDB for historical analysis
- Device states are tracked persistently
- All collections have auto-expiring documents for storage efficiency
