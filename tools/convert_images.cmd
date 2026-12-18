@echo off
docker run --rm --network none -e PYTHONDONTWRITEBYTECODE=1 -v "%~dp0..:/work" -w /work --entrypoint python turi-web tools/convert_images.py
