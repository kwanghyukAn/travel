# ADR-001: UI Stack

## Status

Accepted

## Decision Date

2026-08-21

## Context

The Travel Dashboard requires a premium, mobile-first,
map-centric UI while keeping accessibility and maintainability high.

The project also needs UI code that coding agents can easily inspect,
modify, test, and maintain.

## Decision

We will use:

- shadcn/ui as the primary UI component source
- Base UI as the primitive foundation
- Tailwind CSS for styling
- Motion for React for advanced animation
- project-owned design tokens
- project-owned domain components

Visual libraries such as:

- Magic UI
- Aceternity UI
- Origin UI

may be used only as design inspiration or selective source references.

They must not become additional UI foundations.

## Primitive Policy

Use one primitive foundation only.

Base UI is the approved primitive foundation.

Do not independently introduce:

- Radix UI
- React Aria
- Headless UI
- Ark UI

without a new human architecture decision.

## Animation Policy

Prefer CSS transitions for simple effects.

Use Motion when the interaction requires:

- layout animation
- presence animation
- coordinated transitions
- gestures
- complex state transitions

All Motion usage must respect reduced-motion preferences.

## Glass UI Policy

Glass UI is allowed for:

- NOW floating panel
- map overlays
- bottom sheets
- compact navigation surfaces

Glass UI should not be the default treatment for:

- timeline content
- place cards
- general content surfaces
- all dialogs

Readability has priority over visual effects.

## Bottom Sheet MVP

The MVP will not include complex drag/snap behavior.

Start with simple controlled states such as:

- closed
- partial/open

Advanced drag and snap interactions require later UX review.

## Source Ownership

Prefer UI implementations where application source code is locally owned.

shadcn components may be modified to match the Travel Dashboard
design system.

Avoid treating copied visual components as immutable external code.

## Rejected Alternatives

### Base UI + custom CSS only

Architecturally clean but requires more foundational UI work
than necessary for this product.

### Mantine / MUI

Useful complete design systems, but introduce a larger visual and
architectural surface than desired.

### Multiple primitive systems

Rejected because overlapping focus, portal and interaction systems
increase complexity and testing cost.
