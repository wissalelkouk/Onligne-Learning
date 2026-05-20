'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface Lesson {
  id: number;
  title: string;
  description: string;
  duration: string;
  videoUrl?: string;
  content: string;
  completed: boolean;
  order: number;
}

interface Module {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
  order: number;
}

interface CourseContent {
  id: number;
  title: string;
  description: string;
  modules: Module[];
  totalDuration: string;
  totalLessons: number;
}

export default function CourseLearn({ params }: { params: Promise<{ id: string }> }) {
  const [courseContent, setCourseContent] = useState<CourseContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [courseId, setCourseId] = useState<string>('');
  const [expandedModules, setExpandedModules] = useState<number[]>([]);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // Redirection vers login si non authentifié
  useEffect(() => {
    if (!isAuthenticated && courseContent) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, courseContent]);

  useEffect(() => {
    const getCourseId = async () => {
      const resolvedParams = await params;
      setCourseId(resolvedParams.id);
    };
    
    getCourseId();
  }, [params]);

  useEffect(() => {
    if (!courseId) return;

    const fetchCourseContent = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock course content data
        const mockContent: CourseContent = {
          id: parseInt(courseId),
          title: "Introduction to Programming",
          description: "Learn the fundamentals of programming",
          modules: [
            {
              id: 1,
              title: "Getting Started",
              description: "Introduction to programming concepts",
              order: 1,
              lessons: [
                {
                  id: 1,
                  title: "What is Programming?",
                  description: "Understanding the basics of programming",
                  duration: "15 min",
                  content: "# What is Programming?\n\nProgramming is the art and science of creating instructions that computers can follow to perform specific tasks. Think of it as writing a recipe for a computer - you need to be precise, logical, and step-by-step.\n\n## Key Concepts:\n\n**1. Algorithms**: An algorithm is a step-by-step procedure for solving a problem. Before writing code, programmers often plan their approach using algorithms.\n\n**2. Programming Languages**: Just like humans speak different languages, computers understand different programming languages. Some popular ones include:\n- Python: Great for beginners\n- JavaScript: Essential for web development\n- Java: Used in enterprise applications\n- C++: For system programming\n\n**3. Compilers and Interpreters**: These tools translate human-readable code into machine code that computers can execute.\n\n## Why Learn Programming?\n\n- **Problem Solving**: Programming teaches you to break down complex problems into smaller, manageable parts\n- **Career Opportunities**: High demand for programmers in virtually every industry\n- **Creativity**: Create applications, games, websites, and tools\n- **Automation**: Automate repetitive tasks and save time\n\n## Getting Started\n\nStart with a language that matches your goals:\n- Web development → JavaScript\n- Data science → Python\n- Mobile apps → Swift (iOS) or Kotlin (Android)\n- Game development → C# or C++\n\nRemember: Every expert programmer was once a beginner. Take it one step at a time!",
                  completed: true,
                  order: 1
                },
                {
                  id: 2,
                  title: "Setting Up Your Environment",
                  description: "Install and configure your development tools",
                  duration: "20 min",
                  content: "# Setting Up Your Development Environment\n\nA good development environment is crucial for productive programming. Let's set up everything you need to start coding.\n\n## Essential Tools\n\n**1. Code Editor/IDE**\n- **Visual Studio Code (VS Code)**: Free, lightweight, and powerful\n  - Extensions for Python, JavaScript, and more\n  - Built-in terminal and debugger\n  - Git integration\n- **Alternative**: PyCharm (Python), WebStorm (JavaScript), IntelliJ IDEA\n\n**2. Version Control**\n- **Git**: Track changes in your code\n- **GitHub/GitLab**: Store and share your projects\n\n**3. Programming Language Setup**\n\n### For Python:\n```bash\n# Download from python.org\n# Verify installation\npython --version\npip --version\n```\n\n### For JavaScript/Node.js:\n```bash\n# Download from nodejs.org\n# Verify installation\nnode --version\nnpm --version\n```\n\n## VS Code Setup\n\n**Recommended Extensions:**\n- Python (Microsoft)\n- JavaScript and TypeScript (Microsoft)\n- Prettier (Code formatter)\n- GitLens (Git superpowers)\n- Live Server (for web development)\n\n**Configuration:**\n1. Install extensions\n2. Set up your preferred theme\n3. Configure settings (tab size, auto-save, etc.)\n4. Set up keyboard shortcuts\n\n## Project Structure\n\nOrganize your projects like this:\n```\nmy-project/\n├── src/           # Source code\n├── tests/         # Test files\n├── docs/          # Documentation\n├── README.md      # Project description\n└── .gitignore     # Files to ignore in Git\n```\n\n## Terminal Basics\n\nLearn these essential commands:\n```bash\n# Navigation\ncd                    # Change directory\nls                    # List files (Linux/Mac)\ndir                   # List files (Windows)\npwd                   # Show current directory\n\n# File operations\nmkdir folder-name     # Create folder\ntouch file-name       # Create file\ncp source dest        # Copy file\nmv old new           # Move/rename file\nrm file              # Delete file\n```\n\n## Next Steps\n\n1. Install your chosen tools\n2. Create your first project folder\n3. Write a simple \"Hello, World!\" program\n4. Practice basic terminal commands\n5. Explore your code editor's features\n\nRemember: A well-configured environment makes programming much more enjoyable!",
                  completed: true,
                  order: 2
                }
              ]
            },
            {
              id: 2,
              title: "Basic Concepts",
              description: "Fundamental programming concepts",
              order: 2,
              lessons: [
                {
                  id: 3,
                  title: "Variables and Data Types",
                  description: "Understanding variables and data types",
                  duration: "25 min",
                  content: "# Variables and Data Types\n\nVariables are the building blocks of any program. They act as containers that store data values, allowing you to manipulate and work with information in your code.\n\n## What is a Variable?\n\nA variable is a named storage location in memory that holds a value. Think of it as a labeled box where you can store different types of information.\n\n## Variable Naming Rules\n\n**Good practices:**\n- Use descriptive names (studentAge, not x)\n- Start with a letter or underscore\n- Use camelCase or snake_case\n- Avoid reserved keywords\n\n**Examples:**\n```python\n# Good\nstudent_name = \"Alice\"\ntotal_score = 95\nis_graduated = True\n\n# Bad\nx = \"Alice\"\nn = 95\nb = True\n```\n\n## Common Data Types\n\n**1. Numbers**\n- **Integers**: Whole numbers (1, 42, -7)\n- **Floats**: Decimal numbers (3.14, -0.5, 2.0)\n\n```python\nage = 25          # Integer\nprice = 19.99     # Float\ntemperature = -5   # Can be negative\n```\n\n**2. Strings**\nText data enclosed in quotes:\n```python\nname = \"John Doe\"\nmessage = 'Hello, World!'\nmulti_line = \"\"\"This is a\nmulti-line string\"\"\"\n```\n\n**3. Booleans**\nTrue or False values:\n```python\nis_student = True\nhas_graduated = False\nis_adult = age >= 18\n```\n\n**4. Lists/Arrays**\nCollections of multiple values:\n```python\ngrades = [85, 92, 78, 95]\nnames = [\"Alice\", \"Bob\", \"Charlie\"]\nmixed = [1, \"hello\", True, 3.14]\n```\n\n## Type Conversion\n\nSometimes you need to convert between types:\n```python\n# String to number\nage_str = \"25\"\nage_num = int(age_str)    # 25\n\n# Number to string\nscore = 95\nmessage = \"Your score: \" + str(score)\n\n# Float to integer\nprice = 19.99\nwhole_price = int(price)  # 19\n```\n\n## Constants\n\nSome languages support constants - variables that cannot change:\n```python\nPI = 3.14159\nMAX_STUDENTS = 30\n```\n\n## Best Practices\n\n1. **Choose meaningful names**: `customer_age` is better than `x`\n2. **Initialize variables**: Give them an initial value\n3. **Use appropriate data types**: Don't store numbers as strings\n4. **Keep scope minimal**: Declare variables where you need them\n5. **Document complex variables**: Add comments when necessary\n\n## Common Mistakes to Avoid\n\n- Using undefined variables\n- Confusing string \"5\" with number 5\n- Poor variable naming\n- Not initializing variables\n- Using wrong data types\n\n## Practice Exercise\n\nTry creating variables for:\n1. A student profile (name, age, grades)\n2. A shopping cart (items, prices, quantities)\n3. A weather report (temperature, conditions, humidity)\n\nRemember: Variables make your programs flexible and reusable. Master them, and you're halfway to becoming a great programmer!",
                  completed: false,
                  order: 1
                },
                {
                  id: 4,
                  title: "Control Structures",
                  description: "If statements and loops",
                  duration: "30 min",
                  content: "# Control Structures\n\nControl structures determine the flow of your program. They allow you to make decisions and repeat actions, making your programs dynamic and responsive.\n\n## Decision Making with If Statements\n\n**Basic If Statement**\n```python\nage = 18\nif age >= 18:\n    print(\"You are an adult\")\n```\n\n**If-Else Statement**\n```python\nscore = 85\nif score >= 60:\n    print(\"You passed!\")\nelse:\n    print(\"You failed. Try again.\")\n```\n\n**If-Elif-Else Chain**\n```python\ngrade = 85\nif grade >= 90:\n    letter = \"A\"\nelif grade >= 80:\n    letter = \"B\"\nelif grade >= 70:\n    letter = \"C\"\nelif grade >= 60:\n    letter = \"D\"\nelse:\n    letter = \"F\"\nprint(f\"Your grade is {letter}\")\n```\n\n**Nested If Statements**\n```python\nweather = \"sunny\"\ntemperature = 25\n\nif weather == \"sunny\":\n    if temperature > 20:\n        print(\"Perfect day for a picnic!\")\n    else:\n        print(\"Sunny but a bit cold\")\nelse:\n    print(\"Maybe stay indoors\")\n```\n\n## Loops for Repetition\n\n**For Loops** - When you know how many times to repeat:\n```python\n# Loop through a range\nfor i in range(5):\n    print(f\"Count: {i}\")\n\n# Loop through a list\nfruits = [\"apple\", \"banana\", \"orange\"]\nfor fruit in fruits:\n    print(f\"I like {fruit}\")\n\n# Loop with index\nfor i, fruit in enumerate(fruits):\n    print(f\"{i+1}. {fruit}\")\n```\n\n**While Loops** - When you want to repeat until a condition changes:\n```python\n# Basic while loop\ncount = 0\nwhile count < 5:\n    print(f\"Count: {count}\")\n    count += 1  # Don't forget to update the condition!\n\n# User input validation\npassword = \"\"\nwhile len(password) < 8:\n    password = input(\"Enter a password (at least 8 characters): \")\nprint(\"Password accepted!\")\n```\n\n## Loop Control Statements\n\n**Break** - Exit a loop early:\n```python\nfor number in range(100):\n    if number == 7:\n        print(\"Found 7! Stopping the loop.\")\n        break\n    print(number)\n```\n\n**Continue** - Skip to the next iteration:\n```python\nfor i in range(10):\n    if i % 2 == 0:  # Skip even numbers\n        continue\n    print(i)  # Only prints odd numbers\n```\n\n## Combining Control Structures\n\n**Nested Loops**:\n```python\nfor i in range(3):\n    for j in range(3):\n        print(f\"({i}, {j})\")\n```\n\n**Loops with Conditions**:\n```python\n# Find prime numbers\nfor num in range(2, 20):\n    is_prime = True\n    for i in range(2, num):\n        if num % i == 0:\n            is_prime = False\n            break\n    if is_prime:\n        print(f\"{num} is prime\")\n```\n\n## Real-World Examples\n\n**1. Login System**:\n```python\nmax_attempts = 3\nattempts = 0\n\nwhile attempts < max_attempts:\n    password = input(\"Enter password: \")\n    if password == \"secret123\":\n        print(\"Access granted!\")\n        break\n    else:\n        attempts += 1\n        remaining = max_attempts - attempts\n        print(f\"Wrong password. {remaining} attempts left.\")\nelse:\n    print(\"Account locked. Too many failed attempts.\")\n```\n\n**2. Grade Calculator**:\n```python\nstudents = [\n    {\"name\": \"Alice\", \"scores\": [85, 92, 88]},\n    {\"name\": \"Bob\", \"scores\": [76, 81, 79]},\n    {\"name\": \"Charlie\", \"scores\": [95, 98, 97]}\n]\n\nfor student in students:\n    total = sum(student[\"scores\"])\n    average = total / len(student[\"scores\"])\n    \n    if average >= 90:\n        grade = \"A\"\n    elif average >= 80:\n        grade = \"B\"\n    elif average >= 70:\n        grade = \"C\"\n    else:\n        grade = \"F\"\n    \n    print(f\"{student['name']}: {grade} ({average:.1f})\")\n```\n\n## Best Practices\n\n1. **Keep conditions simple and readable**\n2. **Use meaningful variable names in loops**\n3. **Avoid infinite loops - always have an exit condition**\n4. **Use appropriate loop types** (for vs while)\n5. **Don't nest too deeply - consider functions**\n6. **Handle edge cases** (empty lists, zero values)\n\n## Common Pitfalls\n\n- Off-by-one errors in loops\n- Infinite while loops\n- Forgetting to update loop variables\n- Complex nested conditions\n- Not handling empty inputs\n\n## Practice Exercises\n\n1. Write a program that prints numbers 1-100, but for multiples of 3 print \"Fizz\" instead of the number, and for multiples of 5 print \"Buzz\".\n\n2. Create a simple calculator that keeps asking for operations until the user says \"quit\".\n\n3. Write a program that finds the largest number in a list.\n\nControl structures are the heart of programming logic. Master them, and you can create programs that solve real-world problems!",
                  completed: false,
                  order: 2
                }
              ]
            }
          ],
          totalDuration: "1.5 hours",
          totalLessons: 4
        };
        
        setCourseContent(mockContent);
        // Select first lesson by default
        if (mockContent.modules.length > 0 && mockContent.modules[0].lessons.length > 0) {
          setSelectedLesson(mockContent.modules[0].lessons[0]);
        }
      } catch (error) {
        console.error('Failed to fetch course content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseContent();
  }, [courseId]);

  const toggleModule = (moduleId: number) => {
    setExpandedModules(prev =>
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const selectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const markLessonComplete = async (lessonId: number) => {
    if (!courseContent) return;

    // Update lesson completion status
    const updatedContent = { ...courseContent };
    for (const module of updatedContent.modules) {
      const lesson = module.lessons.find(l => l.id === lessonId);
      if (lesson) {
        lesson.completed = true;
        break;
      }
    }

    setCourseContent(updatedContent);
    
    // Simulate API call to update progress
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Lesson marked as complete');
    } catch (error) {
      console.error('Failed to mark lesson as complete:', error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h1>
          <p className="text-gray-600 mb-4">Please log in to access course content.</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading course content...</p>
      </div>
    );
  }

  if (!courseContent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Course Not Found</h1>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push(`/courses/${courseId}`)}
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              ← Back to Course
            </button>
            <span className="text-gray-400">|</span>
            <span className="text-gray-900 font-medium">{courseContent.title}</span>
          </div>
          <div className="flex items-center space-x-4">
            <a
              href="/profile"
              className="text-gray-700 hover:text-gray-900 transition-colors"
            >
              Profile
            </a>
            <button
              onClick={() => router.push('/')}
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Home
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Course Content Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Content</h3>
              <div className="space-y-4">
                {courseContent.modules.map((module) => (
                  <div key={module.id} className="border border-gray-200 rounded-lg">
                    <button
                      onClick={() => toggleModule(module.id)}
                      className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div>
                        <h4 className="font-medium text-gray-900">{module.title}</h4>
                        <p className="text-sm text-gray-600">{module.lessons.length} lessons</p>
                      </div>
                      <svg
                        className={`w-5 h-5 text-gray-400 transform transition-transform ${
                          expandedModules.includes(module.id) ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {expandedModules.includes(module.id) && (
                      <div className="border-t border-gray-200">
                        {module.lessons.map((lesson) => (
                          <button
                            key={lesson.id}
                            onClick={() => selectLesson(lesson)}
                            className={`w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors ${
                              selectedLesson?.id === lesson.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                lesson.completed
                                  ? 'bg-green-500 border-green-500'
                                  : 'border-gray-300'
                              }`}>
                                {lesson.completed && (
                                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{lesson.title}</p>
                                <p className="text-xs text-gray-500">{lesson.duration}</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Lesson Content */}
          <div className="lg:col-span-2">
            {selectedLesson ? (
              <div className="bg-white rounded-lg shadow-md p-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedLesson.title}</h2>
                  <p className="text-gray-600 mb-4">{selectedLesson.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>{selectedLesson.duration}</span>
                    <span>•</span>
                    <span className={selectedLesson.completed ? 'text-green-600' : 'text-gray-500'}>
                      {selectedLesson.completed ? 'Completed' : 'Not completed'}
                    </span>
                  </div>
                </div>

                <div className="prose prose-lg max-w-none mb-8 text-gray-700 leading-relaxed">
                  {selectedLesson.content.split('\n').map((paragraph, index) => {
                    if (paragraph.startsWith('# ')) {
                      return <h1 key={index} className="text-3xl font-bold mb-4 mt-6">{paragraph.substring(2)}</h1>;
                    } else if (paragraph.startsWith('## ')) {
                      return <h2 key={index} className="text-2xl font-bold mb-3 mt-5">{paragraph.substring(3)}</h2>;
                    } else if (paragraph.startsWith('### ')) {
                      return <h3 key={index} className="text-xl font-bold mb-2 mt-4">{paragraph.substring(4)}</h3>;
                    } else if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                      return <p key={index} className="mb-4"><strong>{paragraph.substring(2, paragraph.length - 2)}</strong></p>;
                    } else if (paragraph.startsWith('- ')) {
                      return <li key={index} className="ml-4 mb-2">{paragraph.substring(2)}</li>;
                    } else if (paragraph.startsWith('```')) {
                      return null; // Skip code block markers
                    } else if (paragraph.trim() === '') {
                      return <br key={index} />;
                    } else {
                      return <p key={index} className="mb-4">{paragraph}</p>;
                    }
                  })}
                </div>

                {/* Video placeholder */}
                {selectedLesson.videoUrl && (
                  <div className="mb-8">
                    <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center">
                      <div className="text-center">
                        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-gray-600">Video lesson would be displayed here</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => markLessonComplete(selectedLesson.id)}
                    disabled={selectedLesson.completed}
                    className={`px-6 py-3 rounded-md transition-colors ${
                      selectedLesson.completed
                        ? 'bg-green-600 text-white cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {selectedLesson.completed ? 'Completed ✓' : 'Mark as Complete'}
                  </button>
                  
                  <div className="flex items-center space-x-4">
                    <button className="text-gray-600 hover:text-gray-800 transition-colors">
                      ← Previous
                    </button>
                    <button className="text-blue-600 hover:text-blue-800 transition-colors">
                      Next →
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-8">
                <div className="text-center">
                  <p className="text-gray-600">Select a lesson to start learning</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
