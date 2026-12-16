# SCRUM-95 - Authentication and Session QA Report

## 1. Test Information

- Project: FitNutro
- Sprint: Sprint 1
- Tester: Abdullah Khan
- Test Date: December 16, 2026
- Branch: dev/abdullah
- Tested Implementation Commit: 1f59935
- Related Story: SCRUM-15
- Related Development Task: SCRUM-94
- Authentication Provider: Clerk
- Environment: Local development

## 2. Automated Testing

All 35 backend regression tests passed, including
18 application and authentication tests.

Backend TypeScript verification also passed.

## 3. Manual Authentication Test Results

| ID | Scenario | Actual Result | Status |
|---|---|---|---|
| AUTH-01 | Empty login fields | Required field validation displayed | PASS |
| AUTH-02 | Invalid email format | Email format validation displayed | PASS |
| AUTH-03 | Unregistered email | Account not found message | PASS |
| AUTH-04 | Incorrect password | Password rejected | PASS |
| AUTH-05 | Correct credentials | Dashboard loaded with USER role | PASS |
| AUTH-06 | Refresh session | Active session remained true using second test account | PASS |
| AUTH-07 | Logout | Active session became false | PASS |
| AUTH-08 | Protected dashboard after logout | Redirected to sign-in | PASS |
| AUTH-09 | Missing authentication token | HTTP 401 | PASS |
| AUTH-10 | Malformed authentication token | HTTP 401 | PASS |
| AUTH-11 | Expired authentication token | HTTP 401 after 90 seconds | PASS |
| AUTH-12 | Cross-account data isolation | Current user's identity returned | PASS |
| AUTH-13 | Previously issued token after logout | Temporarily accepted, later rejected | OBSERVATION |

## 4. API Security Verification

Endpoint: GET /api/users/me

### Unauthorized Requests

- Missing token: HTTP 401.
- Malformed token: HTTP 401.
- Response: Not signed in.
- Cache-Control: no-store.
- No user information returned.

### Expired Token

- Initially valid token: HTTP 200.
- Same token after 90 seconds: HTTP 401.
- Cache-Control: no-store on both requests.

### Cross-Account Isolation

Two distinct authenticated test accounts were used.

- HTTP status: 200.
- Distinct accounts: true.
- Returned current user's data: true.
- Returned other user's identity: false.

The tested endpoint ignored the supplied foreign
user ID and returned the authenticated identity.

### Logout and Token Reuse

- Before logout: HTTP 200.
- Active Clerk session after logout: false.
- Previously issued token after 2 seconds: HTTP 200.
- Same token after another 90 seconds: HTTP 401.
- Cache-Control: no-store on observed responses.

The previously issued token remained temporarily
valid after logout. Immediate token invalidation
was not demonstrated.

## 5. Security Observations

OBS-002: Temporary token validity after logout.

Review whether the application's requirements
allow previously issued JWTs to remain usable
until expiry.

OBS-003: Potential account enumeration.

The login interface displays different messages
for unknown accounts and incorrect passwords.

Security review is recommended before production.

See DEFECTS.md for further details.

## 6. Testing Limitations

- Authentication testing used the Clerk development instance.
- Native Android and iOS authentication was not tested.
- Account isolation was tested on /api/users/me only.
- Exact token expiry time was not measured.
- Immediate server-side token invalidation was not verified.
- Refresh persistence used the second authorized test account.
- Production authentication security was not assessed.

## 7. Final Results

- Manual scenarios executed: 13.
- Passed: 12.
- Security observations requiring review: 1 scenario.
- Additional account enumeration observation: 1.
- Automated backend regression tests: 35 passed.

QA recommendation: In Review, subject to security
requirement review and documented limitations.
