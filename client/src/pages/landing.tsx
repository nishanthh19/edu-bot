import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Zap, Mic, BarChart3 } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl md:text-6xl font-extrabold text-primary-foreground mb-6">
                Meet EduBot
                <span className="block text-accent-foreground">Your AI Learning Buddy!</span>
              </h1>
              <p className="text-xl text-primary-foreground/90 mb-8 leading-relaxed">
                Personalized learning adventures powered by AI. Interactive stories, fun quizzes, and smart recommendations that adapt to your child's learning style.
              </p>
              <Link href="/dashboard" data-testid="link-start-learning">
                <Button size="lg" className="text-lg px-8 py-4 rounded-2xl hover-elevate transform hover:scale-105 transition-all shadow-xl bg-primary-foreground text-primary">
                  🚀 Start Learning
                </Button>
              </Link>
            </div>
            
            <div className="relative">
              <div className="floating-animation rounded-3xl shadow-2xl w-full max-w-md mx-auto bg-gradient-to-br from-primary/20 to-accent/20 p-8">
                <div className="w-32 h-32 bg-gradient-to-br from-primary to-accent rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Lightbulb className="w-16 h-16 text-primary-foreground" />
                </div>
                <div className="text-center text-foreground">
                  <h3 className="text-2xl font-bold mb-2">AI-Powered Learning</h3>
                  <p className="text-muted-foreground">Smart, adaptive, and fun!</p>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-chart-2 rounded-full flex items-center justify-center bounce-gentle">
                <span className="text-2xl">📚</span>
              </div>
              <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-chart-4 rounded-full flex items-center justify-center pulse-slow">
                <span className="text-2xl">⭐</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-secondary">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Our Mission</h2>
          <p className="text-xl text-muted-foreground leading-relaxed mb-12">
            We believe every child learns differently. EduBot uses cutting-edge AI to create personalized learning experiences that adapt to each student's pace, interests, and learning style, making education engaging and effective.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="card-hover">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">AI-Powered Personalization</h3>
                <p className="text-muted-foreground">Smart algorithms that adapt to your child's learning style and pace</p>
              </CardContent>
            </Card>
            
            <Card className="card-hover">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-chart-2 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Mic className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Voice Interaction</h3>
                <p className="text-muted-foreground">Speak with EduBot using natural conversation and voice commands</p>
              </CardContent>
            </Card>
            
            <Card className="card-hover">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-accent-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Progress Tracking</h3>
                <p className="text-muted-foreground">Detailed analytics and progress reports for parents and teachers</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-lg font-bold text-primary">EduBot</span>
              </div>
              <p className="text-muted-foreground">Making learning fun and personalized for every child through the power of AI.</p>
            </div>
            
            <div>
              <h3 className="font-semibold text-foreground mb-4">Product</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Features</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Pricing</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">For Schools</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">For Parents</Button></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-foreground mb-4">Support</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Help Center</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Contact Us</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Privacy Policy</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Terms of Service</Button></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-foreground mb-4">Connect</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Newsletter</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Blog</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Community</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground hover:text-foreground">Social Media</Button></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 EduBot. All rights reserved. Built with ❤️ for young learners everywhere.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
