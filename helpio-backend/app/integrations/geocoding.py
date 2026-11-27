"""Reverse geocoding (a point → pincode and area) through OpenStreetMap's Nominatim, for the post-job form.

Nominatim's usage policy: an identifying User-Agent and at most one request per second. Answers are cached by
~11 m cell; a failure returns None (the customer types the address instead) and isn't cached.
"""

import re
import threading
import time
from dataclasses import dataclass
from functools import lru_cache

import httpx

NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse"
USER_AGENT = "Helpio/1.0 (home services app)"
TIMEOUT_SECONDS = 4.0
MIN_INTERVAL_SECONDS = 1.0
PINCODE = re.compile(r"[1-9]\d{5}")
AREA_KEYS = ("suburb", "neighbourhood", "city_district", "village", "town", "city")

_lock = threading.Lock()
_last_call = 0.0


@dataclass(frozen=True)
class ReversePlace:
    pincode: str | None
    area_name: str | None
    address_line: str | None


def reverse_geocode(latitude: float, longitude: float) -> ReversePlace | None:
    """Pincode, area and street for a point; None when the service is unavailable."""
    try:
        return _lookup(round(latitude, 4), round(longitude, 4))
    except (httpx.HTTPError, ValueError):
        return None


def _wait_turn() -> None:
    """At most one request per second across the process"""
    global _last_call
    with _lock:
        wait = MIN_INTERVAL_SECONDS - (time.monotonic() - _last_call)
        if wait > 0:
            time.sleep(wait)
        _last_call = time.monotonic()


# lru_cache keeps answers only: a raised error isn't stored, so the next try asks again
@lru_cache(maxsize=2048)
def _lookup(latitude: float, longitude: float) -> ReversePlace:
    _wait_turn()
    response = httpx.get(
        NOMINATIM_URL,
        params={"format": "jsonv2", "lat": latitude, "lon": longitude, "zoom": 18, "addressdetails": 1},
        headers={"User-Agent": USER_AGENT, "Accept-Language": "en"},
        timeout=TIMEOUT_SECONDS,
    )
    response.raise_for_status()
    address = response.json().get("address") or {}
    postcode = PINCODE.search(str(address.get("postcode", "")).replace(" ", ""))
    area = next((str(address[key]) for key in AREA_KEYS if address.get(key)), None)
    road = address.get("road")
    street = " ".join(str(part) for part in (address.get("house_number"), road) if part) if road else None
    return ReversePlace(pincode=postcode.group() if postcode else None, area_name=area, address_line=street)
