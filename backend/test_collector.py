import asyncio
from collector import collect_demo_data


async def main():
    collector = collect_demo_data()

    for _ in range(3):
        data = await anext(collector)
        print(data)


asyncio.run(main())