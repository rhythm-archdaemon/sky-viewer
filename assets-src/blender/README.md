# Blender sources

`.blend` files and render settings for the horizon art. Not shipped. Tracked with Git LFS (see `.gitattributes`).

Each horizon render must document:

- **North seam**: which image column is azimuth 0° (North). Azimuth increases eastward.
- **Elevation 0**: which image row is the true horizon line.
- **Sky**: transparent. No baked-in stars or sky.
