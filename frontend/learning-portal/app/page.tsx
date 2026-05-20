'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  image: string;
  category?: string;
  tags?: string[];
  instructor?: string;
  rating?: number;
  students?: number;
}

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState<string[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [courses, searchTerm, selectedLevel, selectedCategory]);

  const filterCourses = () => {
    let filtered = courses;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by level
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(course => course.level.toLowerCase() === selectedLevel.toLowerCase());
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    setFilteredCourses(filtered);
  };

  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:8001/api/courses');
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
        
        // Extract categories
        const courseCategories = data
          .map((course: Course) => course.category)
          .filter((cat: unknown): cat is string => typeof cat === 'string' && cat !== undefined);
        setCategories(courseCategories);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return 'bg-green-100';
      case 'intermediate': return 'bg-yellow-100';
      case 'advanced': return 'bg-purple-100';
      default: return 'bg-gray-100';
    }
  };

  const handleStartCourse = (courseId: number) => {
    router.push(`/courses/${courseId}`);
  };

  return (
    <div className="min-h-screen">
      <header className="glass sticky top-0 z-50">
        <div className="container-modern py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold gradient-text">Learning Platform</h1>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <a
                  href="/profile"
                  className="nav-link"
                >
                  Profile
                </a>
                <span className="text-white/90 font-medium">Welcome, {user?.name}</span>
                <button
                  onClick={logout}
                  className="btn-secondary"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <a
                  href="/auth/login"
                  className="nav-link text-white/90 hover:text-white"
                >
                  Login
                </a>
                <a
                  href="/auth/signup"
                  className="btn-primary"
                >
                  Sign Up
                </a>
              </div>
            )}
          </div>
        </div>
      </header>
      
      <main className="container-modern py-12">
        {/* Hero Section */}
        <div className="hero-gradient rounded-3xl p-12 mb-12 text-white">
          <div className="max-w-3xl">
            <h2 className="text-5xl font-bold mb-6 animate-float">
              Welcome to Your Learning Journey
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Discover amazing courses and expand your knowledge with our modern learning platform
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="btn-primary">
                Explore Courses
              </button>
              <button className="btn-secondary">
                Learn More
              </button>
            </div>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="card p-8 mb-12">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Find Your Perfect Course</h3>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-modern w-full"
              />
            </div>
            <div className="lg:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-modern w-full"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="lg:w-48">
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="input-modern w-full"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          {searchTerm || selectedCategory !== 'all' || selectedLevel !== 'all' ? (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-gray-600">
                Found <span className="font-semibold text-blue-600">{filteredCourses.length}</span> course{filteredCourses.length !== 1 ? 's' : ''}
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setSelectedLevel('all');
                }}
                className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
                Clear filters
              </button>
            </div>
          ) : null}
        </div>
        
        {loading ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full animate-pulse"></div>
              <div className="w-8 h-8 bg-purple-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-8 h-8 bg-pink-600 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
            <p className="text-white/80 mt-4">Loading amazing courses...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-16">
            <div className="card p-8 max-w-md mx-auto">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                {searchTerm || selectedCategory !== 'all' || selectedLevel !== 'all' 
                  ? 'No courses found matching your criteria.' 
                  : 'No courses available.'}
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your filters or search terms to find what you're looking for.
              </p>
              {searchTerm || selectedCategory !== 'all' || selectedLevel !== 'all' ? (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                    setSelectedLevel('all');
                  }}
                  className="btn-primary"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course) => (
              <div key={course.id} className="card card-hover p-6">
                <div className="h-48 course-gradient rounded-xl mb-6 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-3xl mb-2">📚</div>
                    <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                      {course.level}
                    </span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{course.title}</h3>
                <p className="text-gray-600 mb-6 line-clamp-2">{course.description}</p>
                
                <div className="space-y-3 mb-6">
                  {course.category && (
                    <span className="badge-primary">
                      {course.category}
                    </span>
                  )}
                  {course.instructor && (
                    <p className="text-sm text-gray-500 flex items-center">
                      <span className="mr-2">👨‍🏫</span>
                      {course.instructor}
                    </p>
                  )}
                  {course.rating && (
                    <div className="flex items-center">
                      <span className="text-yellow-500">⭐</span>
                      <span className="text-sm font-semibold text-gray-700 ml-1">{course.rating}</span>
                      {course.students && (
                        <span className="text-sm text-gray-500 ml-2">({course.students} students)</span>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 flex items-center">
                    <span className="mr-2">⏱️</span>
                    {course.duration}
                  </span>
                  <button 
                    onClick={() => handleStartCourse(course.id)}
                    className="btn-primary hover-scale"
                  >
                    Start Course
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
