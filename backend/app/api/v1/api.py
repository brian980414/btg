from fastapi import APIRouter
from .routers import (
    products, funds, clients,
    branches, availability, registrations, visits,
    routes_auth, routes_health, subscriptions, transactions,
)
from .routers import ai
api_v1 = APIRouter(prefix="/api/v1")

api_v1.include_router(ai.router,prefix="/ai",tags=["ai"])
api_v1.include_router(visits.router,prefix="/visits",tags=["visits"])
api_v1.include_router(routes_auth.router,prefix="/auth",tags=["auth"])
api_v1.include_router(clients.router,prefix="/clients",tags=["clients"])
api_v1.include_router(products.router,prefix="/products",tags=["products"])
api_v1.include_router(branches.router,prefix="/branches",tags=["branches"])
api_v1.include_router(routes_health.router,prefix="/health",tags=["health"])
api_v1.include_router(transactions.router,prefix="/transactions",tags=["transactions"])
api_v1.include_router(availability.router,prefix="/availability",tags=["availability"])
api_v1.include_router(registrations.router,prefix="/registrations",tags=["registrations"])
api_v1.include_router(subscriptions.router,prefix="/subscriptions",tags=["subscriptions"])
