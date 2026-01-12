from fastapi import APIRouter
from app.routers.auth import router as auth_router
# from app.routers.connections import router as connections_router
# from app.routers.messages  import router as messages_router
# from app.routers.notifications  import router as notifications_router
# from app.routers.payments  import router as payments_router
# from app.routers.profiles import router as profiles_router
# from app.routers.users import router as users_router
# from app.routers.chat import router as chat_router
# from app.routers.discover import router as discoer_router
# # version 1 routes

router = APIRouter(prefix="/api")

router.include_router(auth_router)
# router.include_router(connections_router)
# router.include_router(messages_router)
# router.include_router(notifications_router)
# router.include_router(payments_router)
# router.include_router(profiles_router)
# router.include_router(users_router)
# router.include_router(chat_router)
# router.include_router(discoer_router)
