import asyncio
import json
import websockets


async def main():
    uri = "ws://127.0.0.1:8000/ws/live"

    async with websockets.connect(uri) as websocket:
        print("Connected to F1 data stream!\n")

        for _ in range(5):
            message = await websocket.recv()
            data = json.loads(message)

            print(f"Lap: {data['lap']}")

            for driver in data["drivers"]:
                print(
                    f"{driver['driver']}: "
                    f"{driver['speed_kph']} km/h"
                )

            print("------------------------")


asyncio.run(main())