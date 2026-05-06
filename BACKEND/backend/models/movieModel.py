# backend/models/movieModel.py
#
# Database + collection only. Points at sample_mflix.embedded_movies.

from config.mongoDB import useDatabase

VECTOR_DATABASE_NAME = "sample_mflix"
VECTOR_COLLECTION_NAME = "embedded_movies"

movieDb = useDatabase(VECTOR_DATABASE_NAME)
movieCollection = movieDb[VECTOR_COLLECTION_NAME]
