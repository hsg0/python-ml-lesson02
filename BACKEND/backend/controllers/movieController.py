# backend/controllers/movieController.py
#
# Wired by routes/movieRoutes.py (prefix /movies from main.py):
#   GET /                  -> listMovies
#   GET /genre/{genre}     -> listMoviesByGenre
#   GET /type/{movie_type} -> listMoviesByType
#   GET /{title}           -> getMovieByTitle
#
# Rate limiting: limiter.limiter.RATE_LIMIT applied via movieRateLimit (one shared limit).

# --------------------------------- imports ---------------------------------

import logging
from datetime import datetime
from typing import Any, List, Optional

from bson import Binary
from bson.decimal128 import Decimal128
from fastapi import HTTPException, Query, Request
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from pymongo.errors import PyMongoError

from limiter.limiter import RATE_LIMIT, limiter
from models.movieModel import movieCollection


# --------------------------------- globals ---------------------------------

logger = logging.getLogger(__name__)

movieRateLimit = limiter.limit(RATE_LIMIT)


# --------------------------------- exceptions ---------------------------------


class MovieDatabaseError(Exception):
    """Raised when a MongoDB operation fails; mapped to HTTP 503 in handlers below."""


def mongoValueJsonSafe(value: Any) -> Any:
    """
    Make BSON/doc values JSON-serializable before Pydantic validation.
    Nested Binary/bytes (allowed via extra fields) break model_dump(mode=json)
    when Pydantic decodes them as UTF-8.
    """
    if value is None or isinstance(value, (bool, int, float)):
        return value
    if isinstance(value, datetime):
        return value
    if isinstance(value, str):
        return value
    if isinstance(value, Decimal128):
        return str(value)
    if isinstance(value, (bytes, Binary, bytearray)):
        return bytes(value).decode("utf-8", errors="replace")
    if isinstance(value, dict):
        return {str(k): mongoValueJsonSafe(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [mongoValueJsonSafe(v) for v in value]
    return value


def sanitizeMovieDoc(doc: dict) -> dict:
    out = mongoValueJsonSafe(doc)
    return out if isinstance(out, dict) else {}


# --------------------------------- database fetch helpers ---------------------------------


async def fetchMoviesPage(limit: int, skip: int):
    try:
        cursor = (
            movieCollection.find({}, {"_id": 0})
            .sort("title", 1)
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)
    except PyMongoError:
        logger.exception("MongoDB error in fetchMoviesPage")
        raise MovieDatabaseError("Failed to fetch movies") from None


async def fetchMovieByTitle(title: str):
    try:
        return await movieCollection.find_one({"title": title}, {"_id": 0})
    except PyMongoError:
        logger.exception("MongoDB error in fetchMovieByTitle")
        raise MovieDatabaseError("Failed to fetch movie") from None


async def fetchMoviesByGenre(genre: str, limit: int, skip: int):
    try:
        cursor = (
            movieCollection.find({"genres": genre}, {"_id": 0})
            .sort("title", 1)
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)
    except PyMongoError:
        logger.exception("MongoDB error in fetchMoviesByGenre")
        raise MovieDatabaseError("Failed to fetch movies by genre") from None


async def fetchMoviesByType(movie_type: str, limit: int, skip: int):
    try:
        cursor = (
            movieCollection.find({"type": movie_type}, {"_id": 0})
            .sort("title", 1)
            .skip(skip)
            .limit(limit)
        )
        return await cursor.to_list(length=limit)
    except PyMongoError:
        logger.exception("MongoDB error in fetchMoviesByType")
        raise MovieDatabaseError("Failed to fetch movies by type") from None


# --------------------------------- pydantic schema ---------------------------------


class MovieDocument(BaseModel):
    """
    Schema aligned with sample_mflix.embedded_movies in Atlas (extra fields allowed).
    `extra="allow"` keeps documents valid if MongoDB adds fields we have not listed.
    """

    model_config = ConfigDict(extra="allow", populate_by_name=True)

    plot: Optional[str] = None
    genres: Optional[List[str]] = None
    runtime: Optional[int] = None
    cast: Optional[List[str]] = None
    poster: Optional[str] = None
    title: Optional[str] = None
    fullplot: Optional[str] = None
    languages: Optional[List[str]] = None
    released: Optional[datetime] = None
    directors: Optional[List[str]] = None
    rated: Optional[str] = None
    awards: Optional[dict[str, Any]] = None
    lastupdated: Optional[str] = None
    year: Optional[int] = None
    imdb: Optional[dict[str, Any]] = None
    countries: Optional[List[str]] = None
    movie_type: Optional[str] = Field(default=None, alias="type")
    tomatoes: Optional[dict[str, Any]] = None
    num_mflix_comments: Optional[int] = None


Movie = MovieDocument


# --------------------------------- validation / http helpers ---------------------------------


def raiseServiceUnavailable():
    raise HTTPException(
        status_code=503,
        detail="Database temporarily unavailable",
    )


def validateMovieDocuments(raw: List[dict], *, log_context: str):
    try:
        return [
            MovieDocument.model_validate(sanitizeMovieDoc(doc)) for doc in raw
        ]
    except ValidationError:
        logger.exception("%s: invalid movie payload from database", log_context)
        raise HTTPException(
            status_code=500,
            detail="Invalid movie data from database",
        )


def validateMovieDocument(doc: dict, *, log_context: str):
    try:
        return MovieDocument.model_validate(sanitizeMovieDoc(doc))
    except ValidationError:
        logger.exception("%s: invalid movie payload from database", log_context)
        raise HTTPException(
            status_code=500,
            detail="Invalid movie data from database",
        )


# --------------------------------- route handlers (wired from routes/movieRoutes.py) ---------------------------------


@movieRateLimit
async def listMovies(
    request: Request,
    limit: int = Query(default=10, ge=1, le=100),
    skip: int = Query(default=0, ge=0, le=1000),
):
    try:
        raw = await fetchMoviesPage(limit=limit, skip=skip)
    except MovieDatabaseError:
        raiseServiceUnavailable()
    return validateMovieDocuments(raw, log_context="GET /movies")


@movieRateLimit
async def listMoviesByGenre(
    request: Request,
    genre: str,
    limit: int = Query(default=10, ge=1, le=100),
    skip: int = Query(default=0, ge=0, le=1000),
):
    try:
        raw = await fetchMoviesByGenre(genre=genre, limit=limit, skip=skip)
    except MovieDatabaseError:
        raiseServiceUnavailable()
    return validateMovieDocuments(raw, log_context=f"GET /movies/genre/{genre!r}")


@movieRateLimit
async def listMoviesByType(
    request: Request,
    movie_type: str,
    limit: int = Query(default=10, ge=1, le=100),
    skip: int = Query(default=0, ge=0, le=1000),
):
    try:
        raw = await fetchMoviesByType(movie_type=movie_type, limit=limit, skip=skip)
    except MovieDatabaseError:
        raiseServiceUnavailable()
    return validateMovieDocuments(raw, log_context=f"GET /movies/type/{movie_type!r}")


@movieRateLimit
async def getMovieByTitle(request: Request, title: str):
    try:
        movie = await fetchMovieByTitle(title)
    except MovieDatabaseError:
        raiseServiceUnavailable()
    if not movie:
        raise HTTPException(status_code=404, detail=f"Movie '{title}' not found")
    return validateMovieDocument(movie, log_context=f"GET /movies/{title!r}")
