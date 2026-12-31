---
paths:
  - "ui/**"
---

- The UI draws scenes and sends the user's actions. It never decides layout.
- `mesh/` is plain TypeScript with no React, so it can be tested and reused alone.
- Dispose of any geometry you create.
- Words on screen are short and plain, with no technical terms. Errors say what to do next.
