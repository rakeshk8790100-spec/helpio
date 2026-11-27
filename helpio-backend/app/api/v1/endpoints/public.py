from fastapi import APIRouter, Query
from pydantic import BaseModel

from app.integrations.geocoding import reverse_geocode

from app.core.runtime_settings import runtime_settings

router = APIRouter(tags=["public"])


class PublicConfigResponse(BaseModel):
    # Empty when Google sign-in isn't set up
    google_client_id: str


@router.get("/public-config", response_model=PublicConfigResponse)
def public_config() -> PublicConfigResponse:
    """Values the web app needs before sign-in, as set in the admin console (or .env)."""
    return PublicConfigResponse(google_client_id=runtime_settings().google_client_id.strip())


class ReverseGeocodeResponse(BaseModel):
    # Each null when unknown for that point
    pincode: str | None
    area_name: str | None
    address_line: str | None


@router.get("/geo/reverse", response_model=ReverseGeocodeResponse)
def geo_reverse(
    latitude: float = Query(ge=-90, le=90),
    longitude: float = Query(ge=-180, le=180),
) -> ReverseGeocodeResponse:
    """Pincode and area for a point on the map (the post-job form fills them in). Public: guests post jobs too."""
    place = reverse_geocode(latitude, longitude)
    if place is None:
        return ReverseGeocodeResponse(pincode=None, area_name=None, address_line=None)
    return ReverseGeocodeResponse(pincode=place.pincode, area_name=place.area_name, address_line=place.address_line)
