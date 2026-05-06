# backend/config/mongoDB.py

import logging
import os

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError
from pymongo.server_api import ServerApi

load_dotenv()

logger = logging.getLogger(__name__)

MONGODB_URI = os.getenv("MONGODB_URI")
APP_ENV = os.getenv("APP_ENV", "development")

if not MONGODB_URI:
    raise RuntimeError("MONGODB_URI is missing from environment (.env)")

callingMongoClient = AsyncIOMotorClient(
    MONGODB_URI,
    server_api=ServerApi("1"),
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=10000,
    socketTimeoutMS=20000,
    maxPoolSize=50,
    minPoolSize=1,
    retryWrites=True,
)


async def connectToMongoDB() -> None:
    try:
        logger.info("Connecting to MongoDB Atlas")
        ping_result = await callingMongoClient.admin.command("ping")
        logger.info("MongoDB client ready; models can use their database and collection")
        if APP_ENV == "development":
            logger.debug("MongoDB ping result: %s", ping_result)
    except ServerSelectionTimeoutError as error:
        logger.exception("MongoDB server selection timeout")
        raise RuntimeError(
            "Could not reach MongoDB. Check MONGODB_URI, network, and Atlas IP allowlist."
        ) from error
    except PyMongoError as error:
        logger.exception("MongoDB connection error")
        raise RuntimeError("MongoDB connection failed") from error


def useDatabase(databaseName: str):
    return callingMongoClient[databaseName]


async def disconnectFromMongoDB() -> None:
    logger.info("Disconnecting from MongoDB")
    try:
        callingMongoClient.close()
        logger.info("MongoDB client closed")
    except PyMongoError:
        logger.exception("MongoDB disconnect error")
    except Exception:
        logger.exception("Unexpected error while closing MongoDB client")


async def pingMongoDB() -> None:
    """Lightweight readiness check against the cluster."""
    await callingMongoClient.admin.command("ping")
