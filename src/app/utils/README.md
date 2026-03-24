# Authentication Utilities

This module provides utility functions for handling authentication in the InvoicePro application.

## Available Functions

### `getAuthToken()`
Returns the JWT authentication token from localStorage.

```typescript
import { getAuthToken } from './utils/auth';

const token = getAuthToken();
console.log(token); // eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### `getUserData()`
Returns the user data object from localStorage.

```typescript
import { getUserData } from './utils/auth';

const user = getUserData();
console.log(user);
// {
//   id: 2,
//   name: "Company Admin",
//   email: "admin@abc.com",
//   role: "company_admin"
// }
```

### `isAuthenticated()`
Checks if the user is currently authenticated.

```typescript
import { isAuthenticated } from './utils/auth';

if (isAuthenticated()) {
  // User is logged in
} else {
  // Redirect to login
}
```

### `getAuthHeaders()`
Returns headers object with Authorization token for API requests.

```typescript
import { getAuthHeaders } from './utils/auth';

const headers = getAuthHeaders();
// {
//   'Content-Type': 'application/json',
//   'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
// }
```

### `authenticatedFetch()`
Wrapper around fetch that automatically includes authentication headers.

```typescript
import { authenticatedFetch } from './utils/auth';

// GET request
const response = await authenticatedFetch('http://localhost:5000/api/invoices');
const data = await response.json();

// POST request
const response = await authenticatedFetch('http://localhost:5000/api/invoices', {
  method: 'POST',
  body: JSON.stringify({
    clientName: 'John Doe',
    amount: 5000
  })
});
```

## Usage Example

```typescript
import { authenticatedFetch, getUserData } from './utils/auth';

const MyComponent = () => {
  const user = getUserData();
  
  const fetchInvoices = async () => {
    try {
      const response = await authenticatedFetch('http://localhost:5000/api/invoices');
      
      if (!response.ok) {
        throw new Error('Failed to fetch invoices');
      }
      
      const data = await response.json();
      console.log('Invoices:', data);
    } catch (error) {
      console.error('Error:', error);
    }
  };
  
  return (
    <div>
      <h1>Welcome, {user?.name}</h1>
      <button onClick={fetchInvoices}>Load Invoices</button>
    </div>
  );
};
```

## Stored Data

After successful login, the following data is stored in localStorage:

- `authToken` - JWT token for API authentication
- `userData` - User object with id, name, email, role
- `userName` - User's full name
- `userEmail` - User's email address
- `userRole` - User's role (e.g., "company_admin")
- `isAuthenticated` - Authentication status flag

All this data is automatically cleared when the user logs out.
