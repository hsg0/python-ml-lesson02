from slowapi import Limiter
from slowapi.util import get_remote_address

# Shared SlowAPI instance (main.py sets app.state.limiter).
limiter = Limiter(key_func=get_remote_address)

# One limit string for every @limiter.limit(...) in the API (SlowAPI format).
RATE_LIMIT = "15/second"
