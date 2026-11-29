
import asyncio
from datetime import datetime


async def collect_demo_data():

    drivers = [
        {
            "driver": "VER",
            "progress": 0.00,
            "speed": 310,
            "throttle": 90,
            "brake": False
        },
        {
            "driver": "NOR",
            "progress": 0.32,
            "speed": 305,
            "throttle": 85,
            "brake": False
        },
        {
            "driver": "LEC",
            "progress": 0.65,
            "speed": 300,
            "throttle": 80,
            "brake": False
        }
    ]

    update = 0

    while True:

        for i, driver in enumerate(drivers):

            # Simulate changing throttle and braking
            driver["throttle"] = (
                75 + (update * 7 + i * 13) % 26
            )

            driver["brake"] = update % (12 + i * 3) < 3

            # Simulate acceleration and deceleration
            acceleration = (
                driver["throttle"] / 100 * 0.8
            )

            deceleration = (
                0.9 if driver["brake"] else 0
            )

            driver["speed"] += acceleration - deceleration

            driver["speed"] = max(
                180, min(340, driver["speed"])
            )

            # Convert speed into track progress
            driver["progress"] += (
                driver["speed"] / 3600
            )

        # Determine race positions
        sorted_drivers = sorted(
            drivers,
            key=lambda d: d["progress"],
            reverse=True
        )

        driver_data = []

        for position, driver in enumerate(
            sorted_drivers, start=1
        ):

            gear = min(
                8,
                max(1, int(driver["speed"] // 40))
            )

            rpm = gear * 1400 + int(driver["speed"] * 12)

            driver_data.append({
                "driver": driver["driver"],
                "position": position,
                "speed_kph": round(driver["speed"]),
                "throttle": driver["throttle"],
                "brake": driver["brake"],
                "gear": gear,
                "rpm": rpm,
                "progress": driver["progress"]
            })

        yield {
            "source": "SIMULATION",
            "timestamp": datetime.now().isoformat(),
            "lap": 1 + update // 60,
            "drivers": driver_data
        }

        update += 1
        await asyncio.sleep(1)
