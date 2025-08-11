[plugin:vite:import-analysis] Failed to resolve import "react-error-boundary" from "src/App.tsx". Does the file exist?
C:/Users/Anthony/Documents/Projects/PPT_Generator/apps/frontend/src/App.tsx:4:30
17 |  import { Routes, Route, Navigate } from "react-router-dom";
18 |  import { QueryErrorResetBoundary } from "@tanstack/react-query";
19 |  import { ErrorBoundary } from "react-error-boundary";
   |                                 ^
20 |  import Dashboard from "./pages/Dashboard";
21 |  import CreatePresentation from "./pages/CreatePresentation";
    at TransformPluginContext._formatError (file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:49258:41)
    at TransformPluginContext.error (file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:49253:16)
    at normalizeUrl (file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:64291:23)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)
    at async file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:64423:39
    at async Promise.all (index 5)
    at async TransformPluginContext.transform (file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:64350:7)
    at async PluginContainer.transform (file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:49099:18)
    at async loadAndTransform (file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:51977:27)
    at async viteTransformMiddleware (file:///C:/Users/Anthony/Documents/Projects/PPT_Generator/node_modules/vite/dist/node/chunks/dep-C6uTJdX2.js:62105:24
Click outside, press Esc key, or fix the code to dismiss.
You can also disable this overlay by setting server.hmr.overlay to false in vite.config.ts.