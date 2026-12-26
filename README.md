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

## Next Steps

- 3D Rover Simulation: Embed an A-Frame scene environment inside the camera viewport to visualize robot movement and obstacle distance based on live control inputs