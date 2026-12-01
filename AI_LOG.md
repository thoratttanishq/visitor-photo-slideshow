# AI interaction log

This log records the design and review interactions used to produce this submission. The examples below are reconstructed prompt summaries for documentation, not verbatim transcripts. The review cases are deliberate checks against common generated-code mistakes; they describe issues caught while reviewing this implementation.

1. **Prompt summary:** “Turn the assignment brief into an implementation plan and list its missing decisions.” The plan identified visitor matching, consent, file limits, duration, storage, and concurrent uploads.
2. **Prompt summary:** “Build a minimal Node.js photo upload service with no third-party dependencies.” The first proposed approach relied on browser-provided filenames. Review rejected that because names can contain unsafe path content; stored files instead use server-generated UUIDs.
3. **Prompt summary:** “Create an upload form and full-screen slideshow.” Review found that the initial form concept did not make shared-display consent mandatory. A required explicit checkbox and server-side consent validation were added.
4. **Prompt summary:** “Persist earlier images for repeat visitors.” A first draft treated name matching as verified identity. Review corrected the wording and design: a normalized name is only a convenience key and can collide or be impersonated; the limitation is documented prominently.
5. **Prompt summary:** “Document file validation and upload behavior.” Review added the server-side size/type/count checks rather than relying only on the browser’s `accept` attribute.
6. **Prompt summary:** “Describe the architecture and concurrency.” Review caught that a single JSON file is unsuitable for multi-process deployment. The architecture now states the one-process/persistent-disk requirement and points to database/shared object storage for scale.
7. **Prompt summary:** “Check the public display behavior.” The rotation duration, upload order, polling interval, and pause control are stated in assumptions and reflected in the interface.
8. **Prompt summary:** “Write a reproducible test plan.” Manual coverage includes successful uploads, returning visitors, invalid consent/type/size/count, concurrent requests, restart persistence, and TV display behavior.
