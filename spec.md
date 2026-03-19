# Lite Motion HUD

## Current State
New project with no existing application files.

## Requested Changes (Diff)

### Add
- Futuristic tactical HUD dashboard with dark theme (#000000 bg, #ffc563 amber primary, #ff734d orange-red secondary)
- Fixed top app bar: "SYS_ACTIVE_v1.0" branding, pulsing sensor icon, signal strength indicator, user avatar
- Fixed bottom nav bar: VOICE, DASHBOARD (active), SETTINGS tabs with smooth tab transitions
- Floating action button (bottom-right, orange-red) with + icon opening a modal to add monitoring widgets
- Central AI character hub: large floating AI figure image, decorative concentric HUD rings (dashed + solid SVG), floating overlay cards (Neural Sync 98.4%, CPU LOAD chip, CORE FREQ 4.2 GHZ chip)
- Bento grid dashboard: Core Integrity card (col-span-2, SVG circular progress ring at 82%, firewall/uptime/threats), Link Status card (wifi, OPTIMAL), Pulse Sync card (heart monitor, 72 BPM), Neural Trajectory Mapping animated bar chart (full width), Quick Actions row (CALIBRATE SYSTEM button + refresh button)
- Three nav views: Dashboard (main HUD), Voice (waveform voice interface), Settings (config options panel)
- Animated bar chart: animates on load and on refresh button click
- Calibrate system animation effect on button press
- Glassmorphism cards with backdrop-blur
- Space Grotesk font for headlines/labels, Inter for body
- Radial gradient mandala-grid background
- Slow pulse animations on key HUD elements
- Sharp angular clip-path styling on select elements
- Hover/active states with glow effects

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: store widget list with add/remove capabilities
2. Frontend: build full HUD layout with all components described above
3. Use the generated AI character image at /assets/generated/ai-character-transparent.dim_400x600.png
4. Implement all three nav views with smooth transitions
5. Implement bar chart with animation
6. Implement all interactivity (calibrate, refresh, FAB modal, hover states)
