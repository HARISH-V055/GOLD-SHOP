# Authentication Troubleshooting Guide

## Common Issues and Solutions

### 1. "Registration failed" or "Login failed" without specific error

**Possible Causes:**
- Backend server is not running
- API connection issue
- Validation errors not being displayed

**Solutions:**
1. **Check if backend is running:**
   ```bash
   cd backend
   npm run dev
   ```
   Should see: `Server running on port 5000`

2. **Check if MongoDB is connected:**
   - Look for: `Connected to MongoDB` in backend console
   - If not connected, check your `MONGODB_URI` in `backend/.env`

3. **Check browser console:**
   - Open browser DevTools (F12)
   - Go to Console tab
   - Look for any red error messages
   - Check Network tab to see if API requests are being made

4. **Verify API endpoint:**
   - Backend should be at: `http://localhost:5000`
   - Frontend should proxy `/api` to backend
   - Check `frontend/vite.config.js` has proxy configuration

### 2. "User already exists" error

**Solution:**
- This means the email is already registered
- Use the "Go to Sign In →" link on the error message
- Or try logging in with that email
- Or use Google OAuth if you signed up with Google

### 3. "Invalid credentials" on login

**Possible Causes:**
- Wrong email or password
- Account might be inactive
- Password might not be hashed correctly

**Solutions:**
1. **Double-check email and password**
2. **Try resetting password** (if you have that feature)
3. **Check if account exists:**
   - Try registering again - if you get "User already exists", the account exists
   - The password might be wrong

### 4. Network errors (CORS, connection refused)

**Solutions:**
1. **Check backend CORS settings:**
   - In `backend/server.js`, verify:
     ```javascript
     origin: process.env.FRONTEND_URL || 'http://localhost:3000'
     ```

2. **Check if ports are correct:**
   - Backend: `http://localhost:5000`
   - Frontend: `http://localhost:3000`

3. **Check firewall/antivirus:**
   - Might be blocking localhost connections

### 5. Validation errors not showing

**Solution:**
- The updated code now properly handles validation errors
- Check browser console for detailed error messages
- Validation errors should appear in toast notifications

### 6. Token not being saved

**Solution:**
- Check browser localStorage:
  1. Open DevTools (F12)
  2. Go to Application tab (Chrome) or Storage tab (Firefox)
  3. Check Local Storage → `http://localhost:3000`
  4. Look for `token` key
  5. If missing, login/register might have failed

### 7. User not staying logged in after refresh

**Possible Causes:**
- Token not being saved to localStorage
- Token expired
- Backend not validating token correctly

**Solutions:**
1. **Check token in localStorage** (see above)
2. **Check token expiration:**
   - Default is 7 days (set in `JWT_EXPIRE` in backend `.env`)
3. **Check backend JWT_SECRET:**
   - Must be set in `backend/.env`
   - Should be a long random string

## Testing Steps

### Test Registration:
1. Go to `/register`
2. Fill in all fields:
   - Name: "Test User"
   - Email: "test@example.com"
   - Password: "password123" (min 6 characters)
   - Phone: Optional
3. Click "Create account"
4. Should see success toast and redirect to home

### Test Login:
1. Go to `/login`
2. Enter email and password from registered account
3. Click "Sign in"
4. Should see success toast and redirect to home

### Test Error Handling:
1. Try registering with existing email → Should show error with link to login
2. Try logging in with wrong password → Should show "Invalid credentials"
3. Try registering with invalid email → Should show validation error
4. Try registering with short password → Should show validation error

## Debug Checklist

- [ ] Backend server is running on port 5000
- [ ] Frontend server is running on port 3000
- [ ] MongoDB is connected
- [ ] `.env` files exist in both frontend and backend
- [ ] No errors in backend console
- [ ] No errors in browser console
- [ ] Network requests are being made (check Network tab)
- [ ] API responses have correct structure (`success`, `token`, `user`)
- [ ] Token is being saved to localStorage
- [ ] CORS is configured correctly

## Getting More Information

### Enable Detailed Logging:

**Backend:**
- Check `backend/server.js` console logs
- Check for MongoDB connection messages
- Check for route handler errors

**Frontend:**
- Open browser DevTools Console
- Check for axios errors
- Check Network tab for failed requests
- Look at response data in Network tab

### Common Error Messages:

- `Network Error` → Backend not running or CORS issue
- `401 Unauthorized` → Invalid token or credentials
- `400 Bad Request` → Validation error or bad request data
- `500 Internal Server Error` → Backend error (check backend console)
- `Cannot read property 'token' of undefined` → Response structure issue

## Still Having Issues?

1. **Clear browser cache and localStorage:**
   - Clear all site data
   - Or manually delete `token` from localStorage

2. **Restart both servers:**
   - Stop backend (Ctrl+C)
   - Stop frontend (Ctrl+C)
   - Start backend: `cd backend && npm run dev`
   - Start frontend: `cd frontend && npm run dev`

3. **Check MongoDB:**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Try connecting with MongoDB Compass or CLI

4. **Check environment variables:**
   - Verify all required variables are set
   - No typos in variable names
   - Values are correct (no extra spaces)

