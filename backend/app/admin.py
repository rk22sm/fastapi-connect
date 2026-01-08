from sqladmin import Admin, ModelView
from app.db import engine
from app.models.users import User
from app.models.connection import Connection
from app.models.users import MembershipPlan

from app.models.message import Message
from app.models.notification import Notification
from app.models.profile import Profile
from app.models.subscription import Subscription

def setup_admin(app):
    admin = Admin(app, engine)

    class UserAdmin(ModelView, model=User):
        column_list = [User.id, User.email, User.role]

    class ProfileAdmin(ModelView, model=Profile):
        column_list = [Profile.username, Profile.headline,Profile.bio,Profile.skills,Profile.location]

    admin.add_view(UserAdmin)
    admin.add_view(ProfileAdmin)
