from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import List

app = FastAPI(title="Course Service")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Sample course data
courses = [
    {
        "id": 1,
        "title": "Introduction to Programming",
        "description": "Learn the fundamentals of programming",
        "level": "Beginner",
        "duration": "4 weeks",
        "image": "/images/programming.jpg",
        "category": "Programming",
        "tags": ["basics", "fundamentals", "coding"],
        "instructor": "John Doe",
        "rating": 4.5,
        "students": 1250
    },
    {
        "id": 2,
        "title": "Web Development",
        "description": "Build modern web applications",
        "level": "Intermediate",
        "duration": "6 weeks",
        "image": "/images/webdev.jpg",
        "category": "Web Development",
        "tags": ["html", "css", "javascript", "react"],
        "instructor": "Jane Smith",
        "rating": 4.8,
        "students": 890
    },
    {
        "id": 3,
        "title": "Data Science",
        "description": "Explore data analysis and machine learning",
        "level": "Advanced",
        "duration": "8 weeks",
        "image": "/images/datascience.jpg",
        "category": "Data Science",
        "tags": ["python", "machine learning", "analytics"],
        "instructor": "Dr. Mike Johnson",
        "rating": 4.7,
        "students": 567
    },
    {
        "id": 4,
        "title": "Mobile App Development",
        "description": "Create native mobile applications",
        "level": "Intermediate",
        "duration": "7 weeks",
        "image": "/images/mobile.jpg",
        "category": "Mobile Development",
        "tags": ["ios", "android", "react native"],
        "instructor": "Sarah Wilson",
        "rating": 4.6,
        "students": 432
    },
    {
        "id": 5,
        "title": "UI/UX Design",
        "description": "Design beautiful user interfaces",
        "level": "Beginner",
        "duration": "5 weeks",
        "image": "/images/design.jpg",
        "category": "Design",
        "tags": ["design", "ui", "ux", "figma"],
        "instructor": "Alex Brown",
        "rating": 4.9,
        "students": 789
    }
]

@app.get("/")
def read_root():
    return {"message": "Course Service", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy", "service": "course-service"}

@app.get("/api/courses", response_model=List[dict])
def get_courses():
    return courses

@app.get("/api/courses/{course_id}")
def get_course(course_id: int):
    course = next((course for course in courses if course["id"] == course_id), None)
    if course:
        return course
    return {"error": "Course not found"}, 404

@app.get("/api/categories")
def get_categories():
    categories = list(set(course["category"] for course in courses))
    return {"categories": categories}

@app.get("/api/tags")
def get_tags():
    all_tags = []
    for course in courses:
        all_tags.extend(course["tags"])
    tags = list(set(all_tags))
    return {"tags": tags}