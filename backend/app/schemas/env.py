from logging.config import fileConfig
from sqlalchemy import engine_from_config, pool
from alembic import context

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from app.models import Base  # <- your SQLAlchemy Base where models are defined

config = context.config
fileConfig(config.config_file_name)
target_metadata = Base.metadata
