# --------------------------------- imports ---------------------------------

# built-in modules
import logging
import os
import sys
from contextlib import asynccontextmanager

# third-party modules
import dotenv
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

# slowapi rate limiting
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from limiter.limiter import limiter as limitor

# routes
from routes.langchainRoutes import langchainRouter
from routes.movieRoutes import movieRouter
from routes.mlRoutes import mlRouter
from routes.vectorRoutes import vectorRouter
# database
from config.mongoDB import (
    connectToMongoDB,
    disconnectFromMongoDB,
    pingMongoDB,
)


# --------------------------------- load env ---------------------------------

dotenv.load_dotenv()

# env settings --------------------------

APP_ENV = os.getenv("APP_ENV_ENVIRONMENT") or os.getenv("APP_ENV", "development")

logging.basicConfig(
    level=logging.DEBUG if APP_ENV == "development" else logging.INFO,
    format="%(levelname)s %(name)s %(message)s",
)
# Root DEBUG makes pymongo emit huge topology/heartbeat traces; cap it unless troubleshooting drivers.
logging.getLogger("pymongo").setLevel(logging.WARNING)
# Same for HTTP/OpenAI/Voyage clients: DEBUG leaks full request bodies, prompts, and cookie headers.
for _noisy in ("openai", "httpx", "httpcore", "urllib3", "voyage", "watchfiles"):
    logging.getLogger(_noisy).setLevel(logging.WARNING)
logger = logging.getLogger(__name__)


# --------------------------------- app init (lifespan) ---------------------------------


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("***********************Starting API on http://127.0.0.1:8020")
    try:
        print("--------connecting to MongoDB--------")
        await connectToMongoDB()
        print("--------MongoDB connected--------")
    except Exception as error:
        print(f"Error connecting to the database: {error}")
        logger.exception("MongoDB startup failed")
        sys.exit(1)

    yield

    print("--------disconnecting from MongoDB--------")
    try:
        await disconnectFromMongoDB()
    except Exception as error:
        print(f"Error disconnecting from MongoDB: {error}")
        logger.exception("MongoDB shutdown error")
    print("--------database disconnected--------")


app = FastAPI(
    title="ml-lesson02 backend",
    lifespan=lifespan,
)
app.state.limiter = limitor
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)


# --------------------------------- cors ---------------------------------

origins = [
    "http://localhost:8020",
    "http://localhost:8080",
    "http://127.0.0.1:8020",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8021",
    "http://localhost:8081",
    "http://127.0.0.1:8021",
    "http://localhost:3001",
]

# Optional extra origins from env (comma-separated), merged without duplicates
_extra = [
    o.strip()
    for o in os.getenv("CORS_ORIGINS", "").split(",")
    if o.strip()
]
for origin in _extra:
    if origin not in origins:
        origins.append(origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "*"])


# --------------------------------- health check ---------------------------------


@app.get("/health")
async def health_check():
    try:
        return {
            "status": "ok",
            "message": "API is running",
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
        }


@app.get("/ready")
async def ready():
    try:
        await pingMongoDB()
        return {"status": "ready", "message": "MongoDB is reachable"}
    except Exception:
        logger.exception("Readiness check failed")
        raise HTTPException(
            status_code=503,
            detail="Database temporarily unavailable",
        )


# --------------------------------- routes ---------------------------------

app.include_router(movieRouter, prefix="/movies", tags=["movies"])
app.include_router(mlRouter, prefix="/api")
app.include_router(vectorRouter, prefix="/api")
app.include_router(langchainRouter, prefix="/api")

@app.get("/")
def read_root():
    return {"Hello": "World"}


# ------------- start server with uvicorn and reload, add limiter ---------------------------------


if __name__ == "__main__":
    try:
        print("***********************Starting API on http://127.0.0.1:8020")
        print("-----SYS-Version-----", sys.version)
        print("-----SYS-platform-----", sys.platform)
        print("-----SYS-argv-----", sys.argv)
        reload = APP_ENV == "development"
        uvicorn.run(
            "main:app",
            host="127.0.0.1",
            port=8020,
            reload=reload,
        )
    except Exception as e:
        print(f"Error starting API: {e}")
        sys.exit(1)
