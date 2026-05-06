# backend/routes/movieRoutes.py

from fastapi import APIRouter

from controllers.movieController import (
    getMovieByTitle,
    listMovies,
    listMoviesByGenre,
    listMoviesByType,
)

movieRouter = APIRouter()

movieRouter.get("/")(listMovies)
movieRouter.get("/genre/{genre}")(listMoviesByGenre)
movieRouter.get("/type/{movie_type}")(listMoviesByType)
movieRouter.get("/{title}")(getMovieByTitle)
