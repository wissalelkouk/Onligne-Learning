from fastapi import FastAPI

app = FastAPI(title="Analytics Service")

@app.get("/")
def root():
    return {"message": "Analytics Service", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy", "service": "analytics-service"}

@app.get("/api/analytics/events")
def get_events():
    return {"events": []}