# backend/models/mlModel.py
#
# Database + collection for ML lesson data (GPU checks, run metadata, etc.).
# Same Motor client as movieModel; import mlCollection where persistence is needed.

from config.mongoDB import useDatabase

ML_DATABASE_NAME = "ml_lesson02"
ML_COLLECTION_NAME = "runs"

mlDb = useDatabase(ML_DATABASE_NAME)
mlCollection = mlDb[ML_COLLECTION_NAME]
