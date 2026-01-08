from fastapi import APIRouter

router = APIRouter(
    prefix="/connections",
    tags=["Connections"]
)

@router.get("/")
def list_connections():
    return {"message": "connections ok"}
