import os
from dotenv import load_dotenv
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError, FastAPIError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from starlette.exceptions import HTTPException as StarletteHttpException
from sqlalchemy.exc import InvalidRequestError
from app.admin import setup_admin
from app.db import Base, engine
from app.routers.version_one import router as v1_router
from starlette.middleware.sessions import SessionMiddleware
load_dotenv()

# custom imports

from app.responses.error_responses import ValidationErrorResponse, ErrorResponse
from app.responses.success_response import success_response
from app.models import *  # IMPORTANT: load all models

# create database tables

Base.metadata.create_all(bind=engine)
#Purpose: This creates all the database tables defined in your SQLAlchemy 
# Base object (which is imported from api.v1.utils.database).

app: FastAPI = FastAPI(
    debug=os.environ.get("DEBUG") != "False",
    docs_url="/docs",
    title="Fastapi ConnectPro",
)

setup_admin(app)

app.add_middleware(
    SessionMiddleware,
    secret_key=os.getenv("SESSION_SECRET_KEY") # change this
)
# routes

app.include_router(v1_router)

# cors handler

origins = ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# validation exception handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    :param request: HTTP request object
    :param exc: HTTP exception
    :returns JSONResponse
    """

    errors = []
    for error in exc.errors():
        errors.append(
            {
                "field": error.get("loc")[-1],
                "message": error.get("msg"),
            }
        )
    response = ValidationErrorResponse(errors=errors)
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, content=response.model_dump()
    )
#This handler intercepts validation errors (e.g., when data submitted via
#  a request doesn't match the expected format). It formats the error r
# esponse to return a structured JSON response with error details (field and message).

@app.exception_handler(StarletteHttpException)
async def http_exception_handler(request: Request, exc: StarletteHttpException):
    """
    :param request: HTTP request object
    :param exc: HTTP exception
    :returns JSONResponse
    """

    response = ErrorResponse(status_code=exc.status_code, message=exc.detail)
    return JSONResponse(status_code=exc.status_code, content=response.model_dump())

#This catches standard HTTP errors (such as 404 Not Found or 403 Forbidden) 
# thrown by the application. It responds with a structured error message.
@app.exception_handler(InvalidRequestError)
async def http_exception_handler(request: Request, exc: InvalidRequestError):
    """
    :param request: HTTP request object
    :param exc: HTTP exception
    :returns JSONResponse
    """

    response = ErrorResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, message=exc._message()
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, content=response.model_dump()
    )

#Purpose: This is used for handling SQLAlchemy errors or other invalid requests. 
# It catches issues like database query errors or invalid operations and returns a
#  500 Internal Server Error response.

@app.exception_handler(FastAPIError)
async def http_exception_handler(request: Request, exc: FastAPIError):
    """
    :param request: HTTP request object
    :param exc: HTTP exception
    :returns JSONResponse
    """

    response = ErrorResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, message=exc.detail
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, content=response.model_dump()
    )


@app.get("/")
async def index():
    return success_response(message="Welcome to fastapi-social-media-api")



# start server

if __name__ == "__main__":
    uvicorn.run(app, port=int(os.environ.get("SERVER_PORT", 5001)), reload=False)
