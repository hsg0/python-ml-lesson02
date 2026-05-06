# backend/config/openAI.py

import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")


def getOpenAIClient():
    if not OPENAI_API_KEY:
        raise RuntimeError("OPENAI_API_KEY is missing from .env")

    return OpenAI(api_key=OPENAI_API_KEY)
