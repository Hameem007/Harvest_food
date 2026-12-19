import os
from pathlib import Path
def _load_dotenv():
    for p in (Path(__file__).resolve().parents[1]/".env", Path.cwd()/".env"):
        if p.exists():
            for line in p.read_text().splitlines():
                line=line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k,v=line.split("=",1); os.environ.setdefault(k.strip(),v.strip().strip('"').strip("'"))
            break
_load_dotenv()
DATABASE_URL=os.getenv("DATABASE_URL","sqlite:///./harvest_food.db")
if DATABASE_URL.startswith("postgres://"): DATABASE_URL="postgresql+psycopg://"+DATABASE_URL[len("postgres://"):]
elif DATABASE_URL.startswith("postgresql://"): DATABASE_URL="postgresql+psycopg://"+DATABASE_URL[len("postgresql://"):]
DB_SCHEMA=os.getenv("DB_SCHEMA","").strip().lower()
ADMIN_EMAIL=os.getenv("ADMIN_EMAIL","admin@harvestfood.demo")
ADMIN_PASSWORD=os.getenv("ADMIN_PASSWORD","Admin1234!")
DEBUG=os.getenv("DEBUG","true").lower() in ("1","true","yes")
JWT_SECRET=os.getenv("JWT_SECRET","demo-change-me-in-production")
JWT_EXPIRE_DAYS=int(os.getenv("JWT_EXPIRE_DAYS","30"))
CORS_ORIGINS=[o.strip() for o in os.getenv("CORS_ORIGINS","http://localhost:3001,http://127.0.0.1:3001,http://localhost:3001").split(",") if o.strip()]
