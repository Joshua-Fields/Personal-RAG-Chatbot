from pydantic_settings import BaseSettings
from functools import lru_cache
import os

class Settings(BaseSettings):
    OLLAMA_BASE_URL: str = "http://127.0.0.1:11434"
    OLLAMA_CHAT_MODEL: str = "llama3.1"
    OLLAMA_EMBED_MODEL: str = "nomic-embed-text"

    DATA_DIR: str = "data"
    INDEX_NAME: str = "index"          # data/index.pkl
    MAX_UPLOAD_MB: int = 25            # per file
    CORS_ORIGINS: str = "*"            # dev

@lru_cache
def get_settings() -> Settings:
    os.makedirs("data", exist_ok=True)
    return Settings()
