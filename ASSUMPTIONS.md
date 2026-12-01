# Assumptions

These choices fill gaps in Assignment 1’s visitor photo slideshow brief:

1. **Returning visitor identity:** visitors are matched by a case-insensitive, whitespace-collapsed name (Unicode accents normalized). This is easy to explain and requires no account, but names are not secure identities and collisions/impersonation are possible.
2. **Previous photos:** all previously submitted photos for the matching name remain in the rotation. The interface says this explicitly before upload.
3. **Consent:** the uploader must attest that they have permission and accept display to everyone who can access the event network. Consent is required per upload; organizers must get consent from identifiable people shown in a photo.
4. **Audience and deployment:** this prototype is for a trusted, private event network. It has no user authentication; anyone with access to the app can see photos. Public internet deployment needs access control and moderation before real use.
5. **File types and limits:** JPEG, PNG, and WebP are accepted, maximum 8 MB each, maximum 10 photos per submission. Animated formats, HEIC, and video are out of scope.
6. **Slideshow duration:** each image is shown for seven seconds, then the display advances in upload order. The display refreshes the photo list every 30 seconds.
7. **Simultaneous visitors:** Node handles requests in one event loop and each upload saves files and metadata synchronously. Independent visitor uploads are accepted sequentially by the process; no visitor waits for another user interaction. This is suitable only for a small gathering.
8. **Storage and retention:** images and metadata are kept on the host’s persistent local disk indefinitely until an organizer removes the `data/` directory. Backups, deletion requests, and retention schedules are operational responsibilities.
9. **Upload errors:** invalid submissions are rejected with a human-readable message; valid uploads are saved before the server reports success.
10. **Environment:** a single Node process and persistent writable filesystem are available. Multi-instance deployments need shared storage and a database, so are outside this prototype.
