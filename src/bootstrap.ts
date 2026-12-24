// Load runtime guards before importing the main server so shared modules such
// as axios are patched before veoAutomation is evaluated.
import "./googleDownloadAuthPatch.js";

// When the terminal that started `npm run dev` is closed, nodemon can live on with a broken stdout.
// Without a listener every console.log raises EPIPE → uncaughtException → console.error → EPIPE …
// and the server spins at 100% CPU without answering any request.
for (const stream of [process.stdout, process.stderr]) stream.on("error", () => {});

await import("./server.js");
