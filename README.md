# Robot Control Dashboard

Description: A UI prototype for robotics control and telemetry interface using HTML, CSS, and JavaScript

## Features

- Flexbox Status Header
- CSS Grid cockpit layout
- 3x3 D-Pad controls
- Mobile Media Queries
- 10Hz Telemetry & Physics Loop: Simulates vehicle acceleration/braking inertia, trip odometer tracking, and dynamic motor heating/cooling in °C/°F
- Safety & Power Management: Includes a 2-second startup connection handshake, high-deceleration Emergency Stop with a dedicated System Reset, and battery drain with a low-battery cutoff at 0%.
- Keyboard Controls Modal, Dimmed Backdrop Fade-in, click-outside dismissal, Escape-close guard (so emergency stop isn't triggered while help menu is open)
- Embeded A-Frame scene environment inside viewport with basic synced yaw rotation.

## Next Steps

- Heading aligned translation: Move the rover across the floor plane so forward/reverse driving follows nose direction

- Camera & framing polish: Add a follow camera or orbit/preset angles so the rover stays centered as it travels away from the origin.

- Environment & obstacle cues: Add landmarks, grid lines, or obstacle markers with distance readouts tied to telemetry.

- Telemetry & controls polish: Add visual indicators for thermal lock/emergency stop states, and persist or expose tuning constants (turn rate, acceleration, drain rates).