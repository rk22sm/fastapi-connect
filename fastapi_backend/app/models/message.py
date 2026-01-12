from pydantic import BaseModel

class MessageBase(BaseModel):
    to_user: str
    content: str

class MessageResponse(MessageBase):
    id: str
    from_user: str
    read: bool
    created_at: str
