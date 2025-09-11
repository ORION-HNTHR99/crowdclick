'use client'

import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  const auth = useAuth()
  const user = auth?.user
  const signOut = auth?.signOut

  return (
    <div className="min-h-screen">
      {/* Header/Navigation */}
      <header className="bg-white shadow-sm py-4">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-blue-600">CrowdClick</h1>
          </div>
          <div>
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">
                  Dashboard
                </Link>
                <Button variant="outline" onClick={signOut}>Sign Out</Button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/auth/login" className="text-gray-700 hover:text-blue-600">
                  Login
                </Link>
                <Link href="/auth/register">
                  <Button>Register</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-500 to-indigo-600 py-20 text-white">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Create and Share Polls Instantly</h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">Get real-time feedback from your audience with easy-to-create polls and shareable QR codes.</p>
          <div className="flex justify-center gap-4">
            {user ? (
              <Link href="/polls/create">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">Create a Poll</Button>
              </Link>
            ) : (
              <Link href="/auth/register">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">Get Started</Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose CrowdClick?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold mb-3">Easy Poll Creation</h3>
              <p className="text-gray-600">Create custom polls in seconds with our intuitive interface.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold mb-3">QR Code Sharing</h3>
              <p className="text-gray-600">Share your polls instantly with automatically generated QR codes.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold mb-3">Real-time Results</h3>
              <p className="text-gray-600">Watch responses come in live as participants vote on your polls.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to start collecting feedback?</h2>
          <p className="text-xl mb-8">Join thousands of users who trust CrowdClick for their polling needs.</p>
          {user ? (
            <Link href="/dashboard">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">Go to Dashboard</Button>
            </Link>
          ) : (
            <Link href="/auth/register">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">Sign Up Now</Button>
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p>© {new Date().getFullYear()} CrowdClick. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
} // End of Home component