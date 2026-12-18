# Next.js Bundle Optimization

## Code Splitting & Dynamic Imports
- Converted `ReceptionScene`, `Tower50Interactive`, and `ApartmentWalkthroughScene` in `src/components/showroom/ShowroomExperience.tsx` from static imports to `next/dynamic(..., { ssr: false })`.
- Result: The initial `/showroom` client bundle no longer eagerly includes the apartment walkthrough or reception scene code until the user switches to those modes.

## Build Verification
- `npm run build` (Next.js 16.5.2 Turbopack) compiled in 2.4s, TypeScript finished in 4.0s, and generated 30/30 static pages with zero errors.
