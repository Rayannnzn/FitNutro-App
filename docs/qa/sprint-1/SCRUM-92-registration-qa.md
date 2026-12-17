# SCRUM-92 - Registration QA Report

## 1. Test Information

- Project: FitNutro
- Sprint: Sprint 1
- Tester: Abdullah Khan
- Role: Quality Assurance
- Test Date: December 16, 2026
- Branch: dev/abdullah
- Tested Commit: 1f59935
- Related Story: SCRUM-14
- Environment: Local development
- Database: Neon PostgreSQL
- Authentication Provider: Clerk

## 2. Test Environment

| Component | Environment |
|---|---|
| Operating System | Windows |
| Web Frontend | localhost:3000 |
| Backend | localhost:4000 |
| Mobile Application | Expo Web - localhost:8081 |
| Node.js | v26.13.1 |
| Testing Framework | Vitest |

## 3. Automated Regression Testing

| Test Suite | Passed | Failed |
|---|---:|---:|
| Application and authentication | 18 | 0 |
| Registration | 8 | 0 |
| Onboarding | 9 | 0 |
| Total | 35 | 0 |

Execution duration: 3.90 seconds.

Backend TypeScript, mobile TypeScript and mobile
ESLint checks completed without reported errors.

## 4. Web Registration Test Cases

| ID | Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| REG-01 | Empty fields | Reject submission | Required field validation displayed | PASS |
| REG-02 | Invalid email | Reject invalid email | Email format validation displayed | PASS |
| REG-03 | Weak password | Reject short password | Minimum 15-character requirement displayed | PASS |
| REG-04 | Valid registration | Authenticate user | Dashboard displayed with USER role | PASS |
| REG-05 | Duplicate email | Reject existing email | Email already taken message displayed | PASS |

## 5. Expo Web Registration Test Cases

| ID | Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| MOB-REG-01 | Empty fields | Reject submission | Please complete all fields | PASS |
| MOB-REG-02 | Invalid email | Reject invalid email | Invalid email message displayed | PASS |
| MOB-REG-03 | Short password | Reject weak password | Minimum 8-character message displayed | PASS WITH FINDING |
| MOB-REG-04 | Duplicate email | Reject existing email | Email already taken message displayed | PASS |
| MOB-REG-05 | Successful registration flow | Reach onboarding | Onboarding welcome screen displayed | PARTIALLY VERIFIED |
| MOB-REG-06 | Password between 8 and 14 characters | Reject password below Clerk policy | Minimum 15-character error displayed | PASS |
| MOB-REG-07 | Password mismatch | Reject mismatched passwords | Passwords do not match | PASS |

## 6. Database Verification

Read-only PostgreSQL queries were executed against
the database configured in the local backend.

| Verification | Actual Result | Status |
|---|---|---|
| Database connectivity | Connection successful | PASS |
| Database tables | 33 tables returned | PASS |
| Registered Abdullah account | User record exists | PASS |
| Default user role | USER | PASS |
| Duplicate records for tested email | One matching record | PASS |
| Password column in users table | Not present | PASS |
| Password hash column | Not present | PASS |
| Authentication token column | Not present | PASS |

The account creation timestamp matches the account
created during the current QA session.

The application database mirrors Clerk identities.
Passwords are managed by Clerk rather than stored
in the application's users table.

## 7. Authenticated API Verification

Endpoint: GET /api/users/me

| Verification | Actual Result | Status |
|---|---|---|
| Web HTTP status | 200 | PASS |
| Cache-Control | no-store | PASS |
| Checked sensitive credential fields | None detected | PASS |
| User response fields | Nine fields returned | PASS |
| Expo Web HTTP status | 200 | PASS |
| Expo Web account identity | Matches Neon record | PASS |
| Expo Web user role | USER | PASS |
| Expo Web creation timestamp | Matches Neon record | PASS |

## 8. Identified Defect

BUG-001: Inconsistent mobile password validation.

The mobile application initially reports a minimum
password length of 8 characters, while the actual
Clerk policy rejects passwords shorter than 15.

No successful password policy bypass was observed.

See DEFECTS.md for reproduction steps.

## 9. Testing Limitations

- Native Android and iOS testing was not performed.
- Expo Web and the web frontend returned the same
  account identity and creation timestamp.
- Creation and persistence of a separate mobile
  account were not independently established.
- Database state was not captured before and after
  every rejected registration attempt.
- Clerk internal password hashing was not inspected.
- API checks apply to the tested response only.

## 10. Conclusion

Registration validation, shared account access,
web account persistence and authenticated API
responses behaved as expected in the observed tests.

One non-blocking password validation inconsistency
was identified and requires developer investigation.

QA recommendation: In Review, subject to defect
tracking and the documented testing limitations.
