# backend/services/llmService.py

from config.openAI import getOpenAIClient, OPENAI_MODEL


def buildMovieContext(movies: list[dict]) -> str:
    context_blocks = []

    for index, movie in enumerate(movies, start=1):
        title = movie.get("title", "Untitled")
        year = movie.get("year", "Unknown year")
        genres = ", ".join(movie.get("genres", []))
        plot = movie.get("plot") or movie.get("fullplot") or "No plot available."
        score = movie.get("score", "No score")

        context_blocks.append(
            f"""
Movie {index}
Title: {title}
Year: {year}
Genres: {genres}
Vector Score: {score}
Plot: {plot}
""".strip()
        )

    return "\n\n---\n\n".join(context_blocks)


def createMovieRecommendationExplanation(query: str, movies: list[dict]) -> str:
    if not movies:
        return "No matching movies were found, so I cannot make a recommendation yet."

    client = getOpenAIClient()
    movie_context = buildMovieContext(movies)

    prompt = f"""
You are a helpful movie recommendation assistant.

User search query:
{query}

Retrieved movie results from MongoDB Vector Search:
{movie_context}

Task:
Explain why these movies match the user's search.
Recommend the best 3 movies from the retrieved results.
Use only the movie information provided above.
Do not invent extra movie facts.
Keep the explanation clear and beginner-friendly.
""".strip()

    print("Calling OpenAI model:", OPENAI_MODEL)

    response = client.responses.create(
        model=OPENAI_MODEL,
        input=prompt,
    )

    return response.output_text
