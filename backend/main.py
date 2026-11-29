from fastapi import FastAPI

app = FastAPI(
    title = "F1 Telemetry Dashboard",
    description = "Live Formula 1 timing and telemetry",
    version = "1.0.0"
)

@app.get("/")

def home():
    return {
        "project": "F1 Telemetry Dashboard",
        "status": "online"
    }

@app.get("/health")
def health():
    return {
        "backend": "operational"
    }