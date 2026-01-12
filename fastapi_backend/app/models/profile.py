from typing import List, Optional, Dict
from pydantic import BaseModel
class ProfileBase(BaseModel):
    username: Optional[str] = None
    bio: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    goals: Optional[str] = []
    skills: Optional[str] = []
    experience: Optional[List[str]] = []  
    profile_picture: Optional[str] = None

class ProfileResponse(ProfileBase):
    id: str
    username: str
    headline: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[List[str]] = []
    goals: Optional[List[str]] = []
    profile_picture: Optional[str] = None
    experience: Optional[List[Dict]] = []  # [{"company": "", "role": "", "from": "", "to": ""}]
    location: Optional[str] = None