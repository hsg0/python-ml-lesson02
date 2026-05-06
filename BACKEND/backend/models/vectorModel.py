# backend/models/vectorModel.py

from config.mongoDB import useDatabase

VECTOR_DATABASE_NAME = "sample_mflix"
VECTOR_COLLECTION_NAME = "embedded_movies"

vectorDb = useDatabase(VECTOR_DATABASE_NAME)
vectorCollection = vectorDb[VECTOR_COLLECTION_NAME]
