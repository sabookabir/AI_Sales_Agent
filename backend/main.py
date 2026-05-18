from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import chat, clients, logs, stats, followup

app = FastAPI(title="Memory-Powered Sales Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api", tags=["Chat"])
app.include_router(clients.router, prefix="/api", tags=["Clients"])
app.include_router(logs.router, prefix="/api", tags=["Logs"])
app.include_router(stats.router, prefix="/api", tags=["Stats"])
app.include_router(followup.router, prefix="/api", tags=["Follow-up"])

@app.get("/")
def root():
    return {"message": "Memory-Powered Sales Assistant API is running"}
