# Manual test plan and results

Run `npm start`, then use the same browser for the upload page and `/display.html`. These manual checks are pending; run them on the local server before relying on the results. The automated API checks live in `server.test.js`.

| Check | Steps | Expected | Result |
|---|---|---|---|
| Empty state | Open `/` and `/display.html` with no stored records | Friendly empty states appear | Pending |
| New visitor | Enter a name, select a JPG under 8 MB, check consent, submit | Success message; photo appears in wall and display | Pending |
| Returning visitor | Submit another photo using same name with different case/spacing | Existing visitor record receives new photo; both rotate | Pending |
| Consent required | Submit without checking consent | Upload rejected with consent message | Pending |
| Unsupported file | Submit a GIF or HEIC | Browser/server rejects unsupported type | Pending |
| Too many files | Select 11 photos | Form rejects the submission | Pending |
| Oversized file | Select a photo larger than 8 MB | Form/server rejects it | Pending |
| Concurrent uploads | Submit separate valid requests close together | Both requests complete and metadata remains valid | Pending |
| Persistence | Restart server while retaining `data/`, reload wall | Earlier photos remain available | Pending |
| Display controls | Pause and resume slideshow; wait through interval | Image holds while paused and advances every 7 seconds when playing | Pending |

Manual browser and TV checks need a local interactive session. The server API is covered with automated checks; the checklist should be completed before use at an event.
