SINH NHAT VY — BUILD 2/8
House, Yard and Sky

This build extends BUILD 1 and preserves its module architecture.
The active world module is js/world/HouseWorld.js.
The previous TestRoom.js is retained for reference.

Deploy:
1. Extract the ZIP on Android.
2. Upload the contents of sinh-nhat-vy-build-2/ to the repository root.
3. Commit to the configured branch.
4. GitHub Settings > Pages > Deploy from a branch > main > /(root).

Runtime:
- Three.js 0.170.0 via the existing pinned CDN import map.
- No build step, npm, server, or GitHub Actions.
- The world uses a lightweight custom kinematic collider list.
- Low graphics disables shadow maps; scene uses emissive materials and few point lights.

Controls:
- Use the left joystick to walk.
- Drag the right side to look around.
- Aim at a door, window, lamp switch, or shed door and press the contextual action button.
- The shed remains locked in this build.
- The walk boundary is a 20 metre radius from the house origin.

Important:
The source passes JavaScript syntax checks. Actual Android WebGL performance and
interaction must still be tested on the deployed GitHub Pages URL.
