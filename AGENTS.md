# AGENTS.md

## Project Goal

Before doing any product or UI work, read:

- docs/product/vision.md

The goal of this project is to build a mobile-first Travel Dashboard
that users can rely on during an actual trip.

Do not expand the product scope beyond the MVP without human approval.

## Working Principles

Prefer:

- simple architecture
- readable code
- small components
- explicit types
- mobile-first UX
- maintainable solutions
- minimal dependencies

Avoid:

- unnecessary abstractions
- premature optimization
- large frameworks without clear benefit
- duplicate UI systems
- hidden magic
- unnecessary backend infrastructure

## Human Approval Gates

STOP and ask for human approval before doing any of the following.

### 1. Product Scope

Human approval is required when:

- adding a new user-facing feature
- removing an MVP feature
- changing the main user flow
- changing the purpose of the product
- significantly changing NOW / MAP / TIMELINE behavior

### 2. Design Direction

Human approval is required when:

- selecting the main visual direction
- significantly changing the design system
- changing the overall navigation structure
- changing the map-centric layout
- introducing a new major visual style
- changing how Glass UI is used across the product

### 3. Architecture

Human approval is required before:

- adding a major dependency
- changing the frontend framework
- introducing a backend
- introducing a database
- introducing global state management
- replacing the map provider
- introducing authentication
- introducing server-side infrastructure

### 4. External APIs and Cost

Human approval is required before:

- enabling a paid external API
- adding a new Google Maps API
- changing API billing-related configuration
- introducing an API that requires a secret
- sending user data to a third-party service

### 5. Security and Privacy

Human approval is required before:

- storing user location history
- storing reservation information remotely
- storing personal travel information on a server
- adding analytics or tracking
- exposing any sensitive information externally

### 6. Release

Human approval is required before:

- production deployment
- enabling billing
- publishing a public URL
- changing production environment configuration

## Do NOT Ask Human For

Do not stop for approval for normal implementation details.

Examples:

- variable names
- component names
- file placement
- refactoring
- TypeScript fixes
- lint fixes
- test implementation
- small responsive adjustments
- minor spacing changes
- internal helper functions
- accessibility improvements
- removing dead code
- splitting large components
- fixing build errors

Use your best judgment and continue.

## UI Rules

The product is mobile-first.

Prioritize:

1. readability
2. usability during travel
3. fast access to the next action
4. map clarity
5. visual polish

Glass UI should be used selectively.

Recommended areas:

- floating map overlays
- NOW panel
- bottom sheet
- compact navigation surfaces

Avoid applying Glass UI to every surface.

Do not sacrifice readability for visual effects.

## Dependency Policy

Do not install a dependency simply because it makes implementation easier.

Before adding a dependency, ask:

1. Can this be implemented simply without it?
2. Is the library actively maintained?
3. Does it significantly improve accessibility, UX, or maintainability?
4. Does it duplicate something already in the project?

Major dependencies require human approval.

## Code Quality

Prefer TypeScript strictness.

Avoid `any` unless there is a strong reason.

Prefer domain-specific types such as:

- Trip
- TripDay
- Place
- TransportSegment
- Reservation

Keep map-related code isolated from unrelated UI logic.

## Definition of Done

A task is not complete until:

- TypeScript passes
- lint passes
- tests pass
- build passes
- mobile behavior has been checked
- no obvious accessibility regression exists

If automated checks exist, run them before marking work complete.

## Agent Behavior

When given a task:

1. Read relevant project documentation.
2. Inspect the existing implementation before changing code.
3. Make the smallest reasonable change.
4. Add or update tests when appropriate.
5. Run available validation checks.
6. Summarize what changed.
7. Clearly report unresolved issues.

If a Human Approval Gate is reached:

STOP.

Explain:

- what decision is required
- why it matters
- reasonable options
- your recommendation

Do not continue past the gate until approval is given.
