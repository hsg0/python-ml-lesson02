# backend/services/langchainRagService.py
#
# Purpose:
# This file teaches the LangChain version of our RAG pipeline.
#
# RAG = Retrieval Augmented Generation
#
# Simple meaning:
# 1. Search MongoDB Vector Search for related movies
# 2. Convert those movies into clean text context
# 3. Give that context to the LLM
# 4. Ask the LLM to explain/recommend movies
#
# Manual RAG version:
# vectorService.py + llmService.py
#
# LangChain RAG version:
# vectorService.py + LangChain prompt/model/parser chain


# ------------------------------- imports -------------------------------

import asyncio

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI

from config.openAI import OPENAI_MODEL
from services.vectorService import searchVectorMoviesService


# ------------------------------- step 1 -------------------------------
# Convert search results into a context string.
#
# Why?
# MongoDB returns Python dictionaries.
# The LLM works better when we give it clean readable text.


def convertSearchResultsToContextString(movies: list[dict]) -> str:
    print("Step 1: Convert movie search results into a context string.")

    context_blocks = []

    for index, movie in enumerate(movies, start=1):
        title = movie.get("title", "Untitled")
        year = movie.get("year", "Unknown year")
        genres = ", ".join(movie.get("genres") or [])
        plot = movie.get("plot") or movie.get("fullplot") or "No plot available."
        score = movie.get("score", "No score")

        movie_block = f"""
Movie {index}
Title: {title}
Year: {year}
Genres: {genres}
Vector Score: {score}
Plot: {plot}
""".strip()

        context_blocks.append(movie_block)

    context_string = "\n\n---\n\n".join(context_blocks)

    print("Step 1 complete: Context string created.")
    return context_string


# ------------------------------- step 2 -------------------------------
# Create a LangChain prompt.
#
# Prompt = instructions for the LLM.
#
# LangChain prompt templates allow variables like:
# {query}
# {movie_context}


def createLangChainPrompt():
    print("Step 2: Create LangChain prompt.")

    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                """
You are a helpful movie recommendation assistant.

Rules:
- Use only the movie information provided in the retrieved context.
- Do not invent movie facts.
- Explain why the movies match the user's search.
- Recommend the best 3 movies from the retrieved results.
- Keep the explanation simple and beginner-friendly.
""".strip(),
            ),
            (
                "human",
                """
User search query:
{query}

Retrieved movie context:
{movie_context}

Please answer with:
1. A short summary
2. The best 3 recommendations
3. Why each movie matches the query
""".strip(),
            ),
        ]
    )

    print("Step 2 complete: LangChain prompt created.")
    return prompt


# ------------------------------- step 3 -------------------------------
# Create the LangChain model.
#
# ChatOpenAI is LangChain's wrapper around OpenAI chat models.
#
# temperature:
# 0.0 = more strict/predictable
# 0.2 = still controlled, but a little more natural
# 1.0 = more creative/random


def createLangChainModel():
    print("Step 3: Create LangChain OpenAI model.")

    model = ChatOpenAI(
        model=OPENAI_MODEL,
        temperature=0.2,
    )

    print("Step 3 complete: LangChain model created.")
    return model


# ------------------------------- step 4 -------------------------------
# Create output parser.
#
# The LLM returns a message object.
# StrOutputParser turns that message into a plain string.


def createOutputParser():
    print("Step 4: Create output parser.")

    parser = StrOutputParser()

    print("Step 4 complete: Output parser created.")
    return parser


# ------------------------------- step 5 -------------------------------
# Create the LangChain RAG chain.
#
# This is the main LangChain idea:
#
# prompt | model | parser
#
# Meaning:
# 1. Fill the prompt with data
# 2. Send prompt to the model
# 3. Parse model response into plain text


def createLangChainRagChain():
    print("Step 5: Create LangChain RAG chain.")

    prompt = createLangChainPrompt()
    model = createLangChainModel()
    parser = createOutputParser()

    chain = prompt | model | parser

    print("Step 5 complete: LangChain RAG chain created.")
    return chain


# ------------------------------- step 6 -------------------------------
# Run the full LangChain RAG process.
#
# This is the main service function used by the controller.
#
# Full flow:
# 1. Receive query from frontend
# 2. Search MongoDB Vector Search
# 3. Convert movie results into text context
# 4. Create LangChain chain
# 5. Run chain
# 6. Return response to frontend


async def recommendMoviesWithLangChainService(query: str, limit: int = 5):
    print("================================")
    print("Starting LangChain RAG recommendation")
    print("Query:", query)
    print("Limit:", limit)
    print("================================")

    # Step 6.1: Retrieve similar movies using existing vector search.
    print("Step 6.1: Searching MongoDB Vector Search...")

    search_data = await searchVectorMoviesService(
        query=query,
        limit=limit,
    )

    movies = search_data["results"]

    print("Movies retrieved:", len(movies))

    # Step 6.2: Convert movie results into readable LLM context.
    print("Step 6.2: Converting movie results into context string...")

    movie_context = convertSearchResultsToContextString(movies)

    # Step 6.3: Create LangChain RAG chain.
    print("Step 6.3: Creating LangChain RAG chain...")

    chain = createLangChainRagChain()

    # Step 6.4: Run the chain.
    #
    # chain.invoke() is synchronous.
    # Since FastAPI is async, we run it in a thread so we do not block the event loop.
    print("Step 6.4: Calling OpenAI through LangChain...")

    ai_answer = await asyncio.to_thread(
        chain.invoke,
        {
            "query": query,
            "movie_context": movie_context,
        },
    )

    print("Step 6.4 complete: AI answer created.")

    # Step 6.5: Return clean JSON back to controller/frontend.
    print("Step 6.5: Returning LangChain RAG response.")

    return {
        "query": query,
        "method": "langchain",
        "model": OPENAI_MODEL,
        "search": search_data,
        "aiExplanation": ai_answer,
        "learningNotes": {
            "step1": "MongoDB Vector Search retrieved similar movies.",
            "step2": "Movie results were converted into clean text context.",
            "step3": "LangChain created a reusable prompt template.",
            "step4": "ChatOpenAI sent the prompt to the OpenAI model.",
            "step5": "StrOutputParser converted the model response into plain text.",
            "mainLangChainIdea": "prompt | model | parser",
        },
    }
