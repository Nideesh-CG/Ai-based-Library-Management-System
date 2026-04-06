from fastapi import APIRouter, Body
from pydantic import BaseModel
from typing import List
from app.ai.openrouter import AIRecommendationService

router = APIRouter(prefix="/ai", tags=["AI Services"])
ai_service = AIRecommendationService()

class RecommendationRequest(BaseModel):
    user_history: List[str] = []
    current_interests: str

class ChatRequest(BaseModel):
    message: str
    context: str = ""

@router.post("/recommend-books")
async def recommend_books(request: RecommendationRequest):
    result = await ai_service.get_book_recommendations(
        user_history=request.user_history,
        current_interests=request.current_interests
    )
    return {"recommendations": result}

@router.post("/research-assistant")
async def research_assistant(request: ChatRequest):
    result = await ai_service.chat(request.message, request.context)
    return {"response": result}

@router.post("/demand-prediction")
async def demand_prediction(topics: List[str] = Body(..., embed=True)):
    result = await ai_service.predict_demand(topics)
    return {"predictions": result}

@router.post("/knowledge-graph")
async def knowledge_graph(topic: str = Body(..., embed=True)):
    result = await ai_service.generate_knowledge_graph(topic)
    return {"graph": result}
