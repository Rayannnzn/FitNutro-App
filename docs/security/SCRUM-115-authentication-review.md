# SCRUM-115 - Authentication Security Investigation

## Investigation Information

- Developer: Abdul Rehman Bhatti
- Date: December 17, 2026
- Branch: dev/abdul-rehman
- Tested implementation commit: 3c42e8c
- Related QA task: SCRUM-95
- Authentication provider: Clerk
- Environment: Local development

## OBS-002 - Temporary Token Validity After Logout

The original QA report found that a previously issued
token could temporarily access the protected API after
logout but was rejected after approximately 90 seconds.

Clerk uses short-lived session tokens. Previously issued
tokens may remain valid until their expiration.

### Developer Verification

| Test | Result |
|---|---|
| Token lifetime | 60 seconds |
| Remaining lifetime when inspected | 51 seconds |
| Initial authenticated API request | HTTP 200 |
| Same token after 90 seconds | HTTP 401 |
| Logout | Successful |
| Protected dashboard after logout | Redirected to sign-in |

### Conclusion

The observed behavior is consistent with Clerk's
short-lived session token architecture.

The existing project requirements do not explicitly
require immediate invalidation of previously issued tokens.

Recommendation: retain the current architecture for
Sprint 1, subject to team acceptance of the residual
token-validity window.

Immediate invalidation was not implemented or claimed.
Sensitive future operations may require additional
server-side session verification.

## OBS-003 - Potential Account Enumeration

### Original Finding

The web login interface returned different messages for
unregistered email addresses and incorrect passwords.

### Resolution

Changed the shared FitNutro Clerk development instance:

- Prevent user enumeration: Bulk to Strict
- Device Trust: Unchanged, Active
- Failed sign-in account lockout: Unchanged, Active

### Developer Retesting

| Scenario | Result |
|---|---|
| Unregistered test email | Generic authentication error |
| Registered email with incorrect password | Same generic authentication error |
| Correct login credentials | Passed |
| Logout | Passed |
| Protected dashboard navigation after logout | Passed |

Both unsuccessful password authentication attempts
displayed the same generic error message.

The reported web error-message inconsistency has been
addressed. This does not establish the absence of all
possible account enumeration mechanisms.

## Regression Testing

| Verification | Result |
|---|---|
| Application and authentication tests | 18/18 passed |
| Registration tests | 8/8 passed |
| Total backend tests | 26/26 passed |
| Backend TypeScript | Passed |
| Frontend lint | 0 warnings and 0 errors |
| Frontend production build | Passed |

Backend test duration: 4.78 seconds.

The frontend build reported a non-blocking bundle-size
warning unrelated to this investigation.

## Implementation Scope

- No production source code changes.
- No database schema changes.
- No new dependencies.
- Security improvement applied through Clerk development
  configuration.
- Production configuration remains unverified.

## Pending QA

- Independent retesting by Abdullah Khan.
- Mobile login and logout regression testing.
- Fresh and duplicate registration testing on web
  and mobile following the Strict configuration change.
- Native Android and iOS verification.
- Team acceptance of the residual token-validity window.

## References

- https://clerk.com/docs/guides/how-clerk-works/overview
- https://clerk.com/docs/guides/protect/user-enumeration-protection
- https://clerk.com/docs/guides/sessions/session-tokens

## Recommendation

Move SCRUM-115 to In Review pending independent
QA, integration verification and team acceptance.
