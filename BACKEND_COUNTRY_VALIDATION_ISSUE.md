# Backend Country Validation Issue

## Problem
The profile update endpoint rejects all country values with error:
```
{field: 'country', message: 'Invalid country. Please select from the provided list'}
```

## What We've Tried (Frontend)
✅ Full country names: `"Åland Islands"` → Rejected
✅ ISO 3166-1 uppercase codes: `"AX"`, `"AF"`, `"AO"` → Rejected
✅ ISO 3166-1 lowercase codes: `"ax"`, `"af"`, `"ao"` → Rejected

All formats rejected with same validation error.

## What the Backend Must Provide

### 1. **Validate Backend Country List**
Check what country values the backend actually accepts:

```javascript
// Location: Backend profile validation/schema file
// Find the country field validator
// Example code to check:

const validCountries = ['US', 'GB', 'CA', ...]; // What's in the actual list?
// OR
const countryRegex = /^[A-Z]{2}$/; // Does it expect specific format?
```

### 2. **Frontend Needs to Know**
The backend must return or document:
- **Exact format**: What country values does it accept?
  - ISO 3166-1 alpha-2 (AX, AF, AO)?
  - ISO 3166-1 alpha-3 (ALA, AFG, AGO)?
  - Full country names?
  - Custom list?
  - Numeric codes?

- **Complete valid list**: All countries the backend accepts
- **Case sensitivity**: uppercase/lowercase preference?

### 3. **Action Items for Backend Team**

**Option A**: Return country list from an API endpoint
```javascript
// Create new endpoint: GET /api/v1/auth/countries
// Returns: { success: true, data: ['AX', 'AF', 'AO', ...] }
```

**Option B**: Document valid countries in API docs
```markdown
## Profile Update - Valid Countries
Accepted format: ISO 3166-1 alpha-2 (uppercase)
Valid values: AX, AF, AO, AR, AU, AT, ...
```

**Option C**: Add server-side logging
```javascript
// Backend profile controller - add debug logging
console.log('Received country value:', req.body.country);
console.log('Type:', typeof req.body.country);
console.log('Valid countries list:', validCountries);
```

## Current Frontend Implementation
**File**: `src/pages/dashboard/Settings.jsx`
- Using `country-list` npm package
- Converts to ISO 3166-1 alpha-2 uppercase codes
- Sends format: `"AX"`, `"AF"`, `"AO"`, etc.

```javascript
const countryOptions = useMemo(() => {
  const countries = Object.entries(getCodeList());
  return countries
    .map(([code, name]) => ({
      label: name,
      value: code.toUpperCase(), // Currently sending uppercase codes
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}, []);
```

## Quick Test Instructions
1. **Enable backend logging** to see what country values are being received
2. **Check database** for any existing country values in user profiles
3. **Print the validation list** to see what's actually allowed
4. **Add console output** in the validation middleware

## Once Backend is Fixed
- Frontend will auto-work with whatever format backend specifies
- Just update the `.toUpperCase()` or `.toLowerCase()` or remove formatting based on backend requirement

---
**Status**: 🔴 BLOCKED ON BACKEND
**Next Step**: Backend team must clarify/fix country validation
