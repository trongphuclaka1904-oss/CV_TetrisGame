from fastapi import APIRouter, Request, Response

from ..schemas import Credentials, Registration
from ..services.auth_service import authenticate, current_user, register, session

router = APIRouter(prefix="/auth")


@router.get("/me")
def me(request: Request):
    return current_user(request)


@router.post("/register", status_code=201)
def signup(payload: Registration, request: Request, response: Response):
    return session(request, response, register(payload))


@router.post("/login")
def login(payload: Credentials, request: Request, response: Response):
    return session(request, response, authenticate(payload))


@router.post("/logout")
def logout(request: Request, response: Response):
    return session(request, response)
