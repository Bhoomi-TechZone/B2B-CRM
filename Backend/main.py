import uvicorn
from app import app

print("Starting the FastAPI server...")
if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=3005, reload=True)