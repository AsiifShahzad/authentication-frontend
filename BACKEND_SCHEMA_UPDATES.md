# Backend Schema & API Update Requirements

## Overview
The frontend has been updated to collect user information in **two separate phases**:
1. **Authentication Phase (Signup)**: Email, Password, and Username
2. **Profile Setup Phase (After Login in Dashboard Settings)**: Date of Birth, Country, Gender (optional but can be edited)

This allows users to sign up quickly with their username and complete their profile information later through the dashboard settings profile edit section.

---

## 📋 Database Schema Changes

### User Model/Table Update

**Current Fields (Keep As Is):**
```
- _id / id (Primary Key)
- email (String, Unique, Required)
- password (String, Hashed, Required)
- username (String, Unique, Required, Collected at Signup)
- createdAt (Date, Auto)
- updatedAt (Date, Auto)
- isVerified (Boolean, Default: false) [for email verification]
```

**New Fields to Add:**
```
- dateOfBirth (Date, Optional)
  ├─ Can be added during signup OR edited later in profile settings
  ├─ Cannot be a future date
  └─ Format: ISO 8601 (YYYY-MM-DD)

- country (String, Optional)
  ├─ Can be added during signup OR edited later in profile settings
  ├─ Country name (not code)
  ├─ Must be a valid country from list of ~250 countries
  └─ Example: "United States", "Pakistan", "United Kingdom"

- gender (String, Enum, Optional)
  ├─ Can be added during signup OR edited later in profile settings
  ├─ Allowed values: ["male", "female", "other"]
  └─ Stored in lowercase

- profileCompletionStatus (Boolean, Default: false)
  ├─ Set to true after all profile fields (DOB, country, gender) are completed
  ├─ Use for frontend logic to determine what page to show after login
  └─ true = show dashboard, false = show profile setup page
```

**Complete User Schema Example (MongoDB):**
```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (hashed, required),
  username: String (unique, required, 3-50 chars, letters + spaces, collected at signup),
  dateOfBirth: Date (optional, no future dates),
  country: String (optional, valid country name),
  gender: Enum (optional, values: "male", "female", "other"),
  isVerified: Boolean (default: false),
  profileCompletionStatus: Boolean (default: false),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

---

## 🔄 API Endpoints Changes

### 1. Signup Endpoint (UPDATED TO INCLUDE USERNAME)

**Endpoint:** `POST /api/v1/auth/signup`

**Request Body (UPDATED - Username is Required):**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "username": "john doe"
}
```

**Username Validation at Signup:**
```
- Type: String
- Required: YES (cannot be empty)
- Length: 3-50 characters
- Pattern: Letters and spaces only (no numbers, special chars)
- Unique: YES (no duplicate usernames across all users)
- Error message: "Username must be 3-50 characters with letters and spaces only"
- Additional error: "This username is already taken"
```

**Important:** Do NOT accept dateOfBirth, country, or gender in signup request. Reject if provided with error message: "These fields can only be updated in profile settings after login"

**Response (UPDATED):**
```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "username": "john doe",
    "dateOfBirth": null,
    "country": null,
    "gender": null,
    "isVerified": false,
    "profileCompletionStatus": false
  }
}
```

**Backend Logic for Signup:**
```
1. Validate email format and uniqueness
2. Validate password strength
3. Validate username:
   ├─ Not empty
   ├─ 3-50 characters
   ├─ Letters and spaces only
   ├─ Not already taken (unique check)
4. If validation fails → Return 400 with specific error
5. If username exists → Return 409 Conflict
6. Hash password
7. Create user with provided email, password, username
8. Set dateOfBirth, country, gender to null
9. Set isVerified to false
10. Set profileCompletionStatus to false (user needs to complete profile)
11. Generate JWT token
12. Return token and user object
```

---

### 2. Login Endpoint (NO CHANGES)

**Endpoint:** `POST /api/v1/auth/login`

**Request Body (UNCHANGED):**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response (UPDATED - Include profileCompletionStatus):**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "username": "john doe",
    "dateOfBirth": "1995-05-15",
    "country": "United States",
    "gender": "male",
    "isVerified": true,
    "profileCompletionStatus": true
  }
}
```

**Logic:**
- If `profileCompletionStatus = false` → Frontend shows profile setup form
- If `profileCompletionStatus = true` → Frontend shows dashboard

---

### 3. Profile Update Endpoint (For Dashboard Settings)

**Endpoint:** `PUT /api/v1/auth/profile`

**Use Case:** User updates their profile info in Dashboard → Settings → Edit Profile section

**Authentication:** Required (Bearer token)

**Request Body (All Fields Optional - User Can Update Any/All):**
```json
{
  "username": "jane doe",
  "dateOfBirth": "1995-05-15",
  "country": "United States",
  "gender": "female"
}
```

**Note:** User can update any combination of these fields. At least one field should be provided. Email and password CANNOT be changed through this endpoint (should have separate endpoints for those if needed).

**Validation Rules for Each Field:**
```
- username (if provided): 
  ├─ Type: String
  ├─ Length: 3-50 characters
  ├─ Pattern: Letters and spaces only (no numbers, special chars)
  ├─ Unique: YES (no duplicate usernames, excluding current user)
  ├─ Error message: "Username must be 3-50 characters with letters and spaces only"
  └─ Duplicate error: "This username is already taken"

- dateOfBirth (if provided):
  ├─ Type: Date (ISO 8601 format: YYYY-MM-DD)
  ├─ Validation: Must not be a future date
  ├─ Error message: "Date of birth cannot be in the future"
  └─ Example valid: "1995-05-15"

- country (if provided):
  ├─ Type: String
  ├─ Validation: Must be exact country name from standard list (~250 countries)
  ├─ Error message: "Invalid country. Please select from the provided list"
  ├─ Example valid: "United States", "Pakistan", "United Kingdom", "Canada"
  └─ NOTE: Frontend sends country names, NOT country codes

- gender (if provided):
  ├─ Type: String (Enum)
  ├─ Allowed values ONLY: ["male", "female", "other"]
  ├─ Store in: Lowercase
  └─ Error message: "Gender must be one of: male, female, other"
```

**Response (Success - 200 OK):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "username": "jane doe",
    "dateOfBirth": "1995-05-15",
    "country": "United States",
    "gender": "female",
    "isVerified": true,
    "profileCompletionStatus": true
  }
}
```

**Response (Validation Error - 400 Bad Request):**
```json
{
  "message": "Validation error",
  "errors": {
    "username": "Username must be 3-50 characters with letters and spaces only",
    "dateOfBirth": "Date of birth cannot be in the future",
    "country": "Invalid country. Please select from the provided list",
    "gender": "Gender must be one of: male, female, other"
  }
}
```

**Response (Duplicate Username - 409 Conflict):**
```json
{
  "message": "Username already exists",
  "field": "username"
}
```

**Backend Logic for Profile Update:**
```
1. Verify JWT token is valid (existing middleware)
2. Get authenticated user ID from token
3. For each provided field, validate according to rules above:
   ├─ If validation fails → Return 400 with specific error messages
   ├─ If username is provided and exists for other users → Return 409 Conflict
4. Update only the fields that were provided in request
5. If dateOfBirth, country, AND gender are all provided/non-null → Set profileCompletionStatus = true
6. Otherwise → Keep current profileCompletionStatus value
7. Update updatedAt timestamp
8. Return updated user object with all fields
```

**Important Notes:**
- Profile completion happens when user has filled DOB, country, AND gender
- Username can be changed at any time without affecting profile completion status
- If user updates ONLY username, profileCompletionStatus remains unchanged
- If user fills in DOB, country, gender for the first time → profileCompletionStatus becomes true


---

## 📝 Implementation Checklist

### Database/ORM Changes
- [ ] Ensure `username` field exists in User schema (String, Unique, Required)
- [ ] Add `dateOfBirth` field to User schema (Date, Optional)
- [ ] Add `country` field to User schema (String, Optional)
- [ ] Add `gender` field to User schema (Enum, Optional)
- [ ] Add `profileCompletionStatus` field to User schema (Boolean, Default: false)
- [ ] Create database migration to add new fields to existing users
- [ ] Ensure all fields are indexed properly

### API Endpoints
- [ ] Update signup endpoint to REQUIRE username in request body
- [ ] Validate username uniqueness during signup (return 409 if duplicate)
- [ ] Update signup endpoint to REJECT dateOfBirth, country, gender fields
- [ ] Update login endpoint to return all user fields including profileCompletionStatus
- [ ] Create/Update PUT `/api/v1/auth/profile` endpoint with full validation
- [ ] Add bearer token authentication middleware to profile endpoint
- [ ] Implement optional field updates (user can update any combination)
- [ ] Allow username changes in profile update endpoint
- [ ] Implement username uniqueness validation (excluding current user)
- [ ] Implement dateOfBirth future date validation
- [ ] Create country validation list (accept standard country names)
- [ ] Implement gender enum validation

### Validation Layer
- [ ] Create reusable validators for each field
- [ ] Centralize country list validation
- [ ] Add proper error messages as specified above
- [ ] Ensure validation errors are specific (not generic)
- [ ] Validate at least one field is provided for profile update
- [ ] Prevent email/password changes through profile update endpoint

### Error Handling
- [ ] 400 Bad Request for validation failures
- [ ] 409 Conflict for duplicate username (signup AND profile update)
- [ ] 401 Unauthorized for missing/invalid token on profile endpoint
- [ ] 404 Not Found if user doesn't exist (on profile update)

### Testing
- [ ] Test signup with username → Should succeed
- [ ] Test signup without username → Should fail
- [ ] Test signup with duplicate username → Should fail with 409
- [ ] Test signup with invalid username format → Should fail with 400
- [ ] Test signup rejects extra fields (DOB, country, gender)
- [ ] Test login returns all fields including profileCompletionStatus
- [ ] Test profile update with valid data → Should succeed
- [ ] Test profile update with invalid date → Should fail
- [ ] Test profile update with duplicate username → Should fail with 409
- [ ] Test profile update with invalid country → Should fail
- [ ] Test profile update with invalid gender → Should fail
- [ ] Test profile update with only username change → profileCompletionStatus unchanged
- [ ] Test profile update with DOB+country+gender → profileCompletionStatus = true
- [ ] Test token expiry on profile endpoint → Should return 401
- [ ] Test profile update without token → Should return 401

---

## 🔌 Frontend Integration Points

The frontend will:
1. **During Signup:**
   - Collect email, password, username
   - Validate username (3-50 chars, letters + spaces only)
   - Send all three fields to signup endpoint
   - Receive token and user object
   - Check `profileCompletionStatus`:
     - If `false` → Show profile setup form (for DOB, country, gender)
     - If `true` → Redirect to dashboard

2. **After Login in Dashboard Settings (Edit Profile):**
   - Show editable form with username, DOB, country, gender fields
   - User can click "Edit" to modify any/all of these fields
   - User clicks "Update" button to save changes
   - Frontend validates locally (same rules as backend)
   - Sends PUT request to `/api/v1/auth/profile` with updated fields
   - Token auto-attached via axios interceptor
   - On success → Show success message, update local state
   - On error (duplicate username) → Display specific error messages

3. **API Request Headers:**
   ```
   Authorization: Bearer <jwt_token>
   Content-Type: application/json
   ```

4. **Workflow Diagram:**
   ```
   User visits app
         ↓
   [Login/Signup Modal]
         ↓
   Signup with: email, password, username
         ↓
   Backend validates and creates user
         ↓
   Returns token + profileCompletionStatus = false
         ↓
   Frontend checks profileCompletionStatus
         ↓
   IF false → Show "Complete Your Profile" form
         ↓
   User fills: DOB, country, gender
         ↓
   Clicks "Update" → PUT /api/v1/auth/profile
         ↓
   Backend sets profileCompletionStatus = true
         ↓
   Frontend redirects to Dashboard
   ```

---

## 📌 Important Notes

1. **Username:** Required at signup, can be changed later in profile settings
2. **Profile Update:** User can update any combination of fields (username, DOB, country, gender) through dashboard settings
3. **Profile Completion:** Only DOB, country, AND gender together mark profile as complete (username doesn't affect completion)
4. **Token Validity:** Profile endpoint requires valid JWT token (not expired)
5. **Email Verification:** Existing email verification flow remains unchanged
6. **Password Reset:** Existing password reset endpoints remain unchanged
7. **Date Format:** Use ISO 8601 format (YYYY-MM-DD) exclusively
8. **Country Names:** Use full country names (not ISO codes), match exact capitalization
9. **Gender Values:** Always store in lowercase ("male", "female", "other")
10. **Backward Compatibility:** Existing authenticated users should still work, with new fields as optional
11. **Email & Password:** Cannot be changed through profile update endpoint (should have separate endpoints if needed)
12. **Unique Constraints:** Both email and username must be unique across all users

---

## 💾 Database Migration Example (MongoDB)

```javascript
// Migration to add NEW fields to existing users
// (username should already exist as it was collected at signup)
db.users.updateMany(
  {},
  {
    $set: {
      dateOfBirth: null,
      country: null,
      gender: null,
      profileCompletionStatus: false
    }
  }
);

// Add indexes for commonly queried fields
db.users.createIndex({ email: 1 });
db.users.createIndex({ username: 1 });
db.users.createIndex({ country: 1 });
db.users.createIndex({ gender: 1 });
db.users.createIndex({ profileCompletionStatus: 1 });
```

---

## 🎯 Frontend Validation Mirror

The frontend will also validate locally to provide instant feedback:

```javascript
// Validation rules (same as backend)
const validators = {
  username: /^[a-zA-Z\s]{3,50}$/, // Letters and spaces, 3-50 chars
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, // Basic email format
  password: (pwd) => pwd.length >= 6, // Minimum 6 characters
  dateOfBirth: (date) => new Date(date) < new Date(), // Not future
  country: (val) => countryList.includes(val), // From ~250 country list
  gender: (val) => ["male", "female", "other"].includes(val) // Enum
};

// Frontend shows real-time validation errors as user types
// Example: "Username must be 3-50 characters with letters and spaces only"
```

---

## ✅ Success Criteria

- [x] User can signup with email, password, and username
- [x] Username validation works at signup (3-50 chars, letters + spaces)
- [x] Duplicate username rejected at signup with 409 error
- [x] Extra fields (DOB, country, gender) are rejected during signup
- [x] User receives token immediately after signup
- [x] Login response includes `profileCompletionStatus` flag
- [x] User can edit profile in dashboard settings with email, username, DOB, country, gender
- [x] User can update any combination of fields through profile endpoint
- [x] Username can be changed through profile update endpoint
- [x] All validations work on backend with specific error messages
- [x] Duplicate username returns 409 Conflict (on both signup and profile update)
- [x] Invalid dates are rejected
- [x] Invalid countries are rejected
- [x] Invalid gender values are rejected
- [x] Profile endpoint requires valid bearer token
- [x] Updating only username keeps profileCompletionStatus unchanged
- [x] Completing DOB+country+gender sets profileCompletionStatus = true
- [x] All existing auth flows (email verification, password reset) work unchanged
