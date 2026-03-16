# MongoDB Data Not Showing in Compass - Troubleshooting Guide

## Issue: User data not appearing in MongoDB Compass

If signup/login works but data doesn't appear in Compass, check the following:

## Step 1: Verify Database Name

The default database name is `jewelry_ecommerce`. Check your `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/jewelry_ecommerce
```

**In MongoDB Compass:**
1. Make sure you're connected to: `mongodb://localhost:27017`
2. Look for database named: **`jewelry_ecommerce`** (not `test` or any other name)
3. Click on the database to expand it

## Step 2: Check Collection Name

Mongoose automatically pluralizes model names:
- Model: `User` → Collection: **`users`** (lowercase, plural)

**In MongoDB Compass:**
1. Inside `jewelry_ecommerce` database
2. Look for collection: **`users`** (not `User` or `user`)
3. Click on `users` to view documents

## Step 3: Verify Connection String

Check your `backend/.env` file matches what you're viewing in Compass:

```env
MONGODB_URI=mongodb://localhost:27017/jewelry_ecommerce
```

**Common issues:**
- ✅ Correct: `mongodb://localhost:27017/jewelry_ecommerce`
- ❌ Wrong: `mongodb://localhost:27017/test` (different database)
- ❌ Wrong: `mongodb://127.0.0.1:27017/jewelry_ecommerce` (might work, but verify)

## Step 4: Check Backend Console Logs

After starting your backend server, you should see:

```
Connecting to MongoDB: mongodb://localhost:27017/jewelry_ecommerce
✅ Connected to MongoDB
📊 Database name: jewelry_ecommerce
📝 Collection: users
Server running on port 5000
```

When you register a user, you should see:

```
Creating user with data: { name: '...', email: '...', phone: '...', role: 'customer' }
User created successfully: { id: '...', email: '...', name: '...' }
```

## Step 5: Verify Data is Being Saved

1. **Register a new user** through your frontend
2. **Check backend console** - you should see the log messages above
3. **In MongoDB Compass:**
   - Refresh the `users` collection (click the refresh icon)
   - You should see the new document

## Step 6: Common Issues and Solutions

### Issue: Looking at wrong database
**Solution:** In Compass, make sure you're viewing `jewelry_ecommerce` database, not `test` or `admin`

### Issue: Collection name mismatch
**Solution:** Look for `users` (plural, lowercase), not `User` or `user`

### Issue: Connection string mismatch
**Solution:** 
1. Check `backend/.env` file
2. Make sure `MONGODB_URI` points to `jewelry_ecommerce`
3. Restart backend server after changing `.env`

### Issue: MongoDB not running
**Solution:**
1. Check if MongoDB service is running
2. In Compass, try to connect - if it fails, MongoDB isn't running
3. Start MongoDB service

### Issue: Data exists but not visible
**Solution:**
1. Click the refresh button in Compass
2. Check filters - make sure no filters are applied
3. Try disconnecting and reconnecting in Compass

## Step 7: Test Direct Database Query

In MongoDB Compass, you can run this query to see all users:

```javascript
// In Compass, go to users collection → Documents tab → Filter
{}
```

Or use the MongoDB shell:

```bash
mongosh
use jewelry_ecommerce
db.users.find().pretty()
```

## Step 8: Verify Collection Structure

A user document should look like this:

```json
{
  "_id": ObjectId("..."),
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2a$10$...", // hashed password
  "role": "customer",
  "phone": "1234567890",
  "isActive": true,
  "createdAt": ISODate("..."),
  "updatedAt": ISODate("...")
}
```

## Quick Checklist

- [ ] Backend server is running
- [ ] MongoDB is running
- [ ] Connected to correct database: `jewelry_ecommerce`
- [ ] Looking at correct collection: `users` (plural)
- [ ] `.env` file has correct `MONGODB_URI`
- [ ] Backend console shows "Connected to MongoDB"
- [ ] Backend console shows "User created successfully" when registering
- [ ] Refreshed collection view in Compass
- [ ] No filters applied in Compass

## Still Not Working?

1. **Check backend console** for error messages
2. **Try registering a new user** and watch the console logs
3. **Verify the database name** in the connection string matches what you see in Compass
4. **Check if MongoDB is actually saving** - try creating a document manually in Compass to test

## Need More Help?

Check the backend console output when you register a user. The new logging will show:
- What data is being sent
- Whether the user was created successfully
- Any errors that occur

