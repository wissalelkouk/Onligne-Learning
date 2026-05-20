'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AITutorWidget from '@/components/AITutorWidget';
import FeedbackSystem from '@/components/FeedbackSystem';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  image: string;
}

interface CourseDetailProps {
  params: Promise<{ id: string }>;
}

export default function CourseDetail({ params }: CourseDetailProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [courseId, setCourseId] = useState<string>('');
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // Fallback course data for testing
  const fallbackCourses = {
    '1': {
      id: 1,
      title: "Introduction to Programming",
      description: "Learn the fundamentals of programming",
      level: "Beginner",
      duration: "4 weeks",
      image: "/images/programming.jpg"
    },
    '2': {
      id: 2,
      title: "Web Development",
      description: "Build modern web applications",
      level: "Intermediate",
      duration: "6 weeks",
      image: "/images/webdev.jpg"
    },
    '3': {
      id: 3,
      title: "Data Science",
      description: "Explore data analysis and machine learning",
      level: "Advanced",
      duration: "8 weeks",
      image: "/images/datascience.jpg"
    }
  };

  useEffect(() => {
    const getCourseId = async () => {
      const resolvedParams = await params;
      setCourseId(resolvedParams.id);
    };
    
    getCourseId();
  }, [params]);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!courseId || courseId === 'undefined') return;
      
      console.log('Fetching course with ID:', courseId);
      try {
        const response = await fetch(`/api/courses/${courseId}`);
        console.log('Response status:', response.status);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Course data:', data);
        setCourse(data);
      } catch (error) {
        console.error("Error fetching course:", error);
        // Use fallback data if API fails
        if (fallbackCourses[courseId as keyof typeof fallbackCourses]) {
          setCourse(fallbackCourses[courseId as keyof typeof fallbackCourses]);
        }
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchCourse();
    }
  }, [courseId]);

  const handleStartCourse = () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    router.push(`/courses/${courseId}/learn`);
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    setEnrolling(true);
    try {
      // Simulate enrollment API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setEnrolled(true);
      alert('Successfully enrolled in course!');
    } catch (error) {
      console.error('Enrollment failed:', error);
      alert('Failed to enroll in course. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen hero-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-white rounded-full animate-pulse"></div>
            <div className="w-8 h-8 bg-white/80 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-8 h-8 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
          <p className="text-white/80">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen hero-gradient flex items-center justify-center p-4">
        <div className="card p-8 max-w-md mx-auto text-center">
          <div className="text-6xl mb-4">📚</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Course Not Found</h1>
          <p className="text-gray-600 mb-6">The course you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/')}
            className="btn-primary"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="glass sticky top-0 z-50">
        <div className="container-modern py-4">
          <button
            onClick={() => router.push('/')}
            className="nav-link text-white/90 hover:text-white flex items-center"
          >
            ← Back to Courses
          </button>
        </div>
      </header>

      <main className="container-modern py-12">
        <div className="card p-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Course Image/Visual */}
            <div className="h-64 lg:h-96 course-gradient rounded-2xl flex items-center justify-center">
              <div className="text-center text-white">
                <div className="text-6xl mb-4">📚</div>
                <span className="text-xl font-medium bg-white/20 px-4 py-2 rounded-full">
                  {course.level}
                </span>
              </div>
            </div>

            {/* Course Info */}
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-4">{course.title}</h1>
              
              <div className="flex flex-wrap gap-3 mb-6">
                <span className="badge-primary">
                  {course.level}
                </span>
                <span className="text-gray-600 flex items-center">
                  <span className="mr-2">⏱️</span>
                  {course.duration}
                </span>
              </div>

              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">Course Description</h2>
                <p className="text-gray-600 leading-relaxed text-lg">{course.description}</p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4">
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={handleEnroll}
                    disabled={enrolling || enrolled}
                    className={`btn-primary hover-scale ${
                      enrolled ? 'btn-success' : ''
                    }`}
                  >
                    {enrolling ? 'Enrolling...' : enrolled ? 'Enrolled ✓' : isAuthenticated ? 'Enroll Now' : 'Login to Enroll'}
                  </button>
                  
                  {enrolled && (
                    <button 
                      onClick={handleStartCourse}
                      className="btn-success hover-scale"
                    >
                      Start Learning
                    </button>
                  )}
                  
                  <button className="btn-secondary hover-scale">
                    Preview Course
                  </button>
                </div>
                
                {!isAuthenticated && (
                  <p className="text-gray-600 text-sm">
                    <a href="/auth/login" className="text-blue-600 hover:text-blue-800 font-medium">
                      Login
                    </a>
                    {' '}or{' '}
                    <a href="/auth/signup" className="text-blue-600 hover:text-blue-800 font-medium">
                      Sign up
                    </a>
                    {' '}to enroll in this course
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Feedback System */}
      <div className="container-modern py-8">
        <FeedbackSystem courseId={courseId} type="course" />
      </div>
      
      {/* IA Tutor Widget */}
      <AITutorWidget courseId={courseId} />
    </div>
  );
}
