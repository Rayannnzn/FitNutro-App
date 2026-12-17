# Sprint 1 - Final Defect Retesting Report

## Test Information

- Tester: Abdullah Khan
- Date: December 17, 2026
- Branch: dev/abdullah
- Tested integrated commit: 19ac8c9
- Abdul Rehman commit: 0ac37ad
- Muhammad Riyan commit: fee1c60
- Environment: Local web and Expo Web
- Authentication provider: Clerk

## SCRUM-116 - Password Validation

| Test Case | Result |
|---|---|
| Minimum 15-character password guidance | PASS |
| Password shorter than 8 characters | PASS - rejected |
| Password between 8 and 14 characters | PASS - rejected |
| Mismatched passwords | PASS - rejected |
| Valid registration and verification | PASS |
| Onboarding navigation | PASS |

The mobile registration form now communicates and
enforces the configured 15-character password minimum.

The previously reported validation inconsistency
was not reproduced during retesting.

Recommendation: Accept SCRUM-116 following review.

## SCRUM-115 - Authentication Security

| Test Case | Result |
|---|---|
| Web unregistered email | Generic error - PASS |
| Web incorrect password | Same generic error - PASS |
| Valid authenticated API request | HTTP 200 - PASS |
| Token lifetime | 60 seconds |
| Same token after 90 seconds | HTTP 401 - PASS |
| Mobile invalid credentials | PASS |
| Mobile valid login | PASS |
| Mobile logout and protected route | PASS |

Independent testing reproduced the developer's
token-expiry results.

The web authentication error-message inconsistency
was not reproduced after Strict protection was enabled.

Immediate invalidation of previously issued tokens
was not implemented or verified. The residual
token-validity window requires team acceptance.

Recommendation: Accept SCRUM-115 subject to review
of the documented security limitations.

## Registration and Navigation Regression

| Test Case | Result |
|---|---|
| Fresh web registration | PASS |
| Fresh mobile registration | PASS |
| Duplicate web registration | PASS |
| Duplicate mobile registration | PASS |
| Onboarding completion | PASS |
| Five main navigation tabs | PASS |

These additional manual results were confirmed by
the tester. No separate database before-and-after
snapshots were retained for duplicate registration.

## Automated Regression Results

| Verification | Result |
|---|---|
| Application and authentication tests | 18/18 |
| Registration tests | 8/8 |
| Onboarding tests | 9/9 |
| Total backend tests | 35/35 |
| Backend TypeScript | PASS |
| Mobile TypeScript | PASS |
| Mobile lint | PASS |
| Frontend lint | PASS |
| Frontend production build | PASS |

Test duration: 3.16 seconds.

The frontend build reported a non-blocking bundle-size
warning unrelated to the fixes.

## Limitations

- Native Android and iOS testing was not performed.
- Production deployment and Clerk production settings
  were not verified.
- No comprehensive account-enumeration penetration
  test was performed.
- Immediate token revocation remains unverified.
- Formal accessibility testing remains pending.

## Conclusion

Both development follow-up tickets were independently
retested on the integrated QA branch.

No new blocking defect was reported during these
retests. Recommend acceptance of verified Sprint 1
deliverables after team review, subject to the
documented limitations.
