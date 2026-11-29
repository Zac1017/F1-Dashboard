from fastapi import FastAPI, WebSocket
from collector import collect_demo_data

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

@app.get("/live-data")
async def live_data():
    collector = collect_demo_data()

    data = await anext(collector)

    return data

@app.websocket("/ws/live")
async def live_stream(websocket: WebSocket):
    await websocket.accept()

    collector = collect_demo_data()

    try:
        async for data in collector:
            await websocket.send_json(data)

    except Exception as e:
        print(f"WebSocket error: {e}")

    finally:
        await websocket.close()