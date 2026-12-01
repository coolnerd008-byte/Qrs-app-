# Security Specification

## Data Invariants
1. `_connection_test_`: Can be read by anyone for connection test, no writes.
2. `communityCases`: Any signed-in user can create. Any user can read. Only the original creator (visitorId) can update or delete.
3. `respiratoryCases`: Only signed in users can create/update/delete. Any user can read.
4. `mannequinCases`: Only signed in users can create/update/delete. Any user can read.
5. `curatedImages`: Any user can read, signed in user can create.
6. `content`: Any signed in user can read and update.
7. `settings`: Any signed in user can read and update.
8. `userProgress`: Users can only read/write their own progress (`visitorId == request.auth.uid`).
9. `clinicalAssets`: Any user can read and write.
10. `usage_tracking`: Users can only read/write their own usage.

## The "Dirty Dozen" Payloads
1. `communityCases_spoofOwner`: Attempt to create a communityCase with a `visitorId` that is not `request.auth.uid`. (Should deny)
2. `communityCases_updateOthers`: Attempt to update someone else's communityCase. (Should deny)
3. `userProgress_readOthers`: Attempt to read another user's progress. (Should deny)
4. `userProgress_writeOthers`: Attempt to write another user's progress. (Should deny)
5. `usage_tracking_spoof`: Attempt to write to a tracking ID that doesn't start with `request.auth.uid`. (Should deny)
6. `content_unauthed`: Unauthenticated user attempting to edit content. (Should deny)
7. `settings_unauthed`: Unauthenticated user attempting to change settings. (Should deny)
8. `communityCases_unauthed`: Unauthenticated user attempting to create case. (Should deny)
... and more in automated test.
