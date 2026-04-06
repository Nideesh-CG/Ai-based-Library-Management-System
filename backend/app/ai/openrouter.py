import httpx
from typing import List
from app.config import get_settings

settings = get_settings()

class AIRecommendationService:
    def __init__(self):
        self.api_key = settings.openrouter_api_key
        self.base_url = "https://openrouter.ai/api/v1"
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Smart Library System",
            "Content-Type": "application/json"
        }

    async def _call_llm(self, system: str, user_msg: str) -> str:
        if not self.api_key:
            return "AI service unavailable. Please provide an OpenRouter API key in .env."
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=self.headers,
                    json={"model": "google/gemini-2.0-flash-001", "messages": [{"role": "system", "content": system}, {"role": "user", "content": user_msg}]},
                    timeout=30.0
                )
                response.raise_for_status()
                return response.json()["choices"][0]["message"]["content"]
            except httpx.HTTPStatusError as e:
                return f"AI error ({e.response.status_code}): {e.response.text[:200]}"
            except Exception as e:
                return f"AI service error: {str(e)}"

    async def get_book_recommendations(self, user_history: List[str], current_interests: str) -> str:
        system = "You are a professional university librarian AI. Recommend exactly 3 books. For each, give: title, author, and a brief reason. Format clearly with numbered list."
        user_msg = f"Reading history: {', '.join(user_history) if user_history else 'None'}. Interests: {current_interests}"
        return await self._call_llm(system, user_msg)

    async def chat(self, message: str, context: str = "") -> str:
        system = "You are an AI Research Assistant for a university library. Help faculty with literature reviews, methodology guidance, citation suggestions, and research questions. Be thorough and academic."
        user_msg = f"{context}\n\nUser question: {message}" if context else message
        return await self._call_llm(system, user_msg)

    async def predict_demand(self, topics: List[str]) -> str:
        system = "You are a library analytics AI. Given book topics, predict demand trends for the next 30 days. Return a JSON array of objects with fields: topic, current_demand (0-100), predicted_demand (0-100), confidence (High/Medium/Low), reason."
        user_msg = f"Predict demand for: {', '.join(topics)}"
        return await self._call_llm(system, user_msg)

    async def generate_knowledge_graph(self, topic: str) -> str:
        system = "You are a knowledge mapping AI. Given a topic, generate a JSON object with: center_node (the topic), and nodes (array of 6 related subtopics, each with fields: label, relation, key_books (array of 2 book titles)). This helps researchers discover related fields."
        user_msg = f"Generate knowledge graph for: {topic}"
        return await self._call_llm(system, user_msg)
