'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="glass sticky top-0 z-50 backdrop-blur-lg border-b border-white/20">
      <div className="container-modern">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">L</span>
            </div>
            <span className="text-xl font-bold gradient-text">LearnHub</span>
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/" className="nav-link hover:text-blue-600 transition-colors">
              Accueil
            </Link>
            <Link href="/courses" className="nav-link hover:text-blue-600 transition-colors">
              Cours
            </Link>
            {isAuthenticated && (
              <Link href="/ai-tutor" className="nav-link hover:text-blue-600 transition-colors flex items-center space-x-1">
                <span>🤖</span>
                <span>IA Tutor</span>
              </Link>
            )}
            <Link href="/analytics" className="nav-link hover:text-blue-600 transition-colors">
              Analytics
            </Link>
            <Link href="/feedback" className="nav-link hover:text-blue-600 transition-colors">
              Feedback
            </Link>
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="hidden md:block text-right">
                  <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <div className="relative">
                  <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold hover:shadow-lg transition-shadow"
                  >
                    {user?.name?.charAt(0).toUpperCase()}
                  </button>
                  
                  {/* Dropdown Menu */}
                  {isMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                      <Link
                        href="/profile"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Mon Profil
                      </Link>
                      <Link
                        href="/my-courses"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Mes Cours
                      </Link>
                      <hr className="my-2 border-gray-200" />
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        Déconnexion
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link href="/auth/login" className="btn-secondary">
                  Connexion
                </Link>
                <Link href="/auth/signup" className="btn-primary">
                  Inscription
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-4">
              <Link href="/" className="nav-link hover:text-blue-600 transition-colors">
                Accueil
              </Link>
              <Link href="/courses" className="nav-link hover:text-blue-600 transition-colors">
                Cours
              </Link>
              {isAuthenticated && (
                <Link href="/ai-tutor" className="nav-link hover:text-blue-600 transition-colors flex items-center space-x-1">
                  <span>🤖</span>
                  <span>IA Tutor</span>
                </Link>
              )}
              <Link href="/analytics" className="nav-link hover:text-blue-600 transition-colors">
                Analytics
              </Link>
              <Link href="/feedback" className="nav-link hover:text-blue-600 transition-colors">
                Feedback
              </Link>
              {isAuthenticated && (
                <>
                  <Link href="/profile" className="nav-link hover:text-blue-600 transition-colors">
                    Mon Profil
                  </Link>
                  <Link href="/my-courses" className="nav-link hover:text-blue-600 transition-colors">
                    Mes Cours
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-left nav-link text-red-600 hover:text-red-700 transition-colors"
                  >
                    Déconnexion
                  </button>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
