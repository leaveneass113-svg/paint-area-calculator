# Copilot instructions

## Build, test, and lint

- Install dependencies with `npm install`.
- Start the development server with `npm run dev` (Express serves the API and Vite middleware on port 3000).
- Run `npm run build` to build the Vite frontend and bundle `server.ts` as `dist/server.cjs`.
- Run `npm start` to start the production server after building.
- Run `npm run lint` for the TypeScript check (`tsc --noEmit`; there is no separate ESLint script).
- Run all tests with `npm test`.
- Run one test by name with `node --import tsx --test --test-name-pattern="createFallbackRooms returns a usable room list" tests/planAnalysis.test.ts`. Replace the pattern and file as needed.

## Architecture

- `src/main.tsx` mounts the React app; `src/App.tsx` owns the room list and editing state, and passes updates to `RoomCard` and `SummaryPanel`.
- `src/types.ts` defines the shared room and dimension shapes. `src/utils.ts` owns area calculations; `src/planAnalysis.ts` currently provides example fallback rooms.
- `src/components/UploadFloorPlan.tsx` posts an image as multipart field `planImage` to `POST /api/analyze-plan`, then adds client-side IDs to the returned rooms and dimension rows.
- `server.ts` runs Express, accepts the upload in memory with Multer, and sends the image to Gemini when `GEMINI_API_KEY` is configured. During development it mounts Vite middleware; in production it serves `dist/`. Missing configuration and AI failures return API errors rather than sample analysis results.
- A room's editable numeric values are strings. In wall mode, wall area is calculated from width × height × quantity × sides; in perimeter mode it is perimeter × height, with a ×2 multiplier when `paintSide` is `both`. Net area subtracts deductions (clamped at zero) and adds ceiling area when enabled. The summary aggregates room net areas and estimates paint units from coverage and coats.
- Styling is in `src/index.css` and component utility classes, with Tailwind integrated through the Vite plugin.

## Repository-specific conventions and caveats

- Keep numeric form values as strings in `RoomData` and convert them in the shared helpers in `src/utils.ts`; avoid duplicating area formulas in UI components.
- The AI response schema in `server.ts` does not require IDs. Keep upload-side ID generation in `UploadFloorPlan.tsx` when changing the API shape.
- The current test suite uses Node's built-in test runner with `tsx`; `tests/planAnalysis.test.ts` is the existing test file.
