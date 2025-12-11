import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { Car, MapPin, CreditCard, Clock, Bell, Users, Sparkles, Zap, Shield, ChevronRight, Menu, X } from "lucide-react";
import { useState } from "react";

function Home() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-teal-50/30">
      {/* Navigation */}
      <nav className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:shadow-teal-500/40 transition-all duration-300 group-hover:scale-105">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">SmartPark</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-muted-foreground hover:text-teal-600 transition-colors font-medium">Features</a>
            <a href="#how-it-works" className="text-muted-foreground hover:text-teal-600 transition-colors font-medium">How it Works</a>
            <a href="#pricing" className="text-muted-foreground hover:text-teal-600 transition-colors font-medium">Pricing</a>
          </div>
          
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Button variant="ghost" onClick={() => navigate('/dashboard')} className="font-medium">
                  Dashboard
                </Button>
                <Button onClick={handleSignOut} variant="outline" className="font-medium">
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="font-medium hover:text-teal-600">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 transition-all duration-300">
                    Get Started
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
            <a href="#features" className="block py-2 text-muted-foreground hover:text-teal-600 transition-colors font-medium">Features</a>
            <a href="#how-it-works" className="block py-2 text-muted-foreground hover:text-teal-600 transition-colors font-medium">How it Works</a>
            <a href="#pricing" className="block py-2 text-muted-foreground hover:text-teal-600 transition-colors font-medium">Pricing</a>
            <div className="pt-3 border-t space-y-2">
              {user ? (
                <>
                  <Button variant="outline" className="w-full" onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }}>
                    Dashboard
                  </Button>
                  <Button variant="ghost" className="w-full" onClick={() => { handleSignOut(); setMobileMenuOpen(false); }}>
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block">
                    <Button variant="outline" className="w-full">Sign In</Button>
                  </Link>
                  <Link to="/register" className="block">
                    <Button className="w-full bg-gradient-to-r from-teal-500 to-cyan-600">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-1000" />
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-500" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <Badge className="mb-6 bg-gradient-to-r from-teal-100 to-cyan-100 text-teal-700 hover:from-teal-200 hover:to-cyan-200 border-teal-200 px-4 py-1.5 text-sm font-medium animate-in fade-in slide-in-from-bottom-3 duration-500">
            <Sparkles className="w-4 h-4 mr-2 inline" />
            RFID-Powered Technology
          </Badge>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700">
            Smart Parking Made{" "}
            <span className="bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-transparent">
              Simple
            </span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-900">
            Experience seamless parking with real-time slot availability, RFID-based entry/exit, 
            and hassle-free online booking. No more circling for spots.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-6 duration-1000">
            {user ? (
              <Link to="/parking-map">
                <Button size="lg" className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-lg px-8 shadow-xl shadow-teal-500/25 hover:shadow-teal-500/40 transition-all duration-300 hover:scale-105">
                  <MapPin className="mr-2 h-5 w-5" />
                  Book a Spot Now
                </Button>
              </Link>
            ) : (
              <Link to="/register">
                <Button size="lg" className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-lg px-8 shadow-xl shadow-teal-500/25 hover:shadow-teal-500/40 transition-all duration-300 hover:scale-105">
                  <Zap className="mr-2 h-5 w-5" />
                  Start Free Trial
                </Button>
              </Link>
            )}
            <Link to={user ? "/parking-map" : "/login"}>
              <Button size="lg" variant="outline" className="text-lg px-8 border-2 hover:bg-teal-50 hover:border-teal-300 transition-all duration-300 hover:scale-105">
                <MapPin className="mr-2 h-5 w-5" />
                View Live Map
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6bTAtMThjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center group">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">500+</div>
              <div className="text-teal-100 font-medium">Parking Slots</div>
            </div>
            <div className="text-center group">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">10K+</div>
              <div className="text-teal-100 font-medium">Happy Users</div>
            </div>
            <div className="text-center group">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">99.9%</div>
              <div className="text-teal-100 font-medium">Uptime</div>
            </div>
            <div className="text-center group">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">&lt;2s</div>
              <div className="text-teal-100 font-medium">Gate Response</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-teal-100 text-teal-700 border-teal-200">Features</Badge>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            Everything You Need for{" "}
            <span className="bg-gradient-to-r from-teal-500 to-cyan-500 bg-clip-text text-transparent">Smart Parking</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Our comprehensive platform handles everything from booking to payment, 
            with real-time updates and seamless RFID integration.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="group border-2 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-500/10 transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-teal-50/30">
            <CardHeader>
              <div className="w-14 h-14 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-teal-500/20 group-hover:scale-110 transition-transform duration-300">
                <MapPin className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">Real-Time Parking Map</CardTitle>
              <CardDescription className="text-base">
                Interactive map showing live slot availability with green/red indicators. 
                Find and book your spot instantly.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="group border-2 hover:border-green-300 hover:shadow-xl hover:shadow-green-500/10 transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-green-50/30">
            <CardHeader>
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-green-500/20 group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">RFID Access Control</CardTitle>
              <CardDescription className="text-base">
                Seamless entry and exit with RFID tags linked to your vehicle. 
                No tickets, no hassle, just drive through.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="group border-2 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-blue-50/30">
            <CardHeader>
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
                <CreditCard className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">Secure Payments</CardTitle>
              <CardDescription className="text-base">
                Pay securely with Stripe integration. Automatic billing, 
                digital receipts, and transparent pricing.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="group border-2 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-purple-50/30">
            <CardHeader>
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">Easy Booking</CardTitle>
              <CardDescription className="text-base">
                Book in advance or on-the-spot. Select your slot, duration, 
                and vehicle - all in a few clicks.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="group border-2 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/10 transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-orange-50/30">
            <CardHeader>
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-orange-500/20 group-hover:scale-110 transition-transform duration-300">
                <Bell className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">Smart Notifications</CardTitle>
              <CardDescription className="text-base">
                Get alerts for booking confirmations, expiry warnings, 
                and real-time updates on your parking status.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="group border-2 hover:border-rose-300 hover:shadow-xl hover:shadow-rose-500/10 transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-white to-rose-50/30">
            <CardHeader>
              <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-rose-500/20 group-hover:scale-110 transition-transform duration-300">
                <Users className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">Admin Dashboard</CardTitle>
              <CardDescription className="text-base">
                Comprehensive management tools with analytics, user management, 
                and real-time system monitoring.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-gradient-to-br from-slate-50 to-teal-50/50 py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-teal-100 text-teal-700 border-teal-200">How It Works</Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              Get Started in{" "}
              <span className="bg-gradient-to-r from-teal-500 to-cyan-500 bg-clip-text text-transparent">4 Easy Steps</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Get started in minutes with our simple process
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8 relative">
            {/* Connection line */}
            <div className="hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-1 bg-gradient-to-r from-teal-200 via-cyan-200 to-blue-200 rounded-full" />
            
            <div className="text-center relative group">
              <div className="w-24 h-24 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-3xl flex items-center justify-center mx-auto mb-6 text-white text-3xl font-bold shadow-xl shadow-teal-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 relative z-10">
                1
              </div>
              <h3 className="font-bold text-xl mb-3">Register</h3>
              <p className="text-muted-foreground">Create your account and add your vehicle details</p>
            </div>
            <div className="text-center relative group">
              <div className="w-24 h-24 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 text-white text-3xl font-bold shadow-xl shadow-cyan-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 relative z-10">
                2
              </div>
              <h3 className="font-bold text-xl mb-3">Get RFID Tag</h3>
              <p className="text-muted-foreground">Link your RFID tag to your registered vehicle</p>
            </div>
            <div className="text-center relative group">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 text-white text-3xl font-bold shadow-xl shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 relative z-10">
                3
              </div>
              <h3 className="font-bold text-xl mb-3">Book & Pay</h3>
              <p className="text-muted-foreground">Select your slot, duration, and complete payment</p>
            </div>
            <div className="text-center relative group">
              <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 text-white text-3xl font-bold shadow-xl shadow-indigo-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 relative z-10">
                4
              </div>
              <h3 className="font-bold text-xl mb-3">Park & Go</h3>
              <p className="text-muted-foreground">Drive in, RFID opens the gate automatically</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-24">
        <Card className="bg-gradient-to-br from-teal-600 via-cyan-600 to-blue-600 border-0 text-white overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6bTAtMThjMC0yLjIwOS0xLjc5MS00LTQtNHMtNCAxLjc5MS00IDQgMS43OTEgNCA0IDQgNC0xLjc5MSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20" />
          <CardContent className="p-12 md:p-16 text-center relative z-10">
            <Sparkles className="w-12 h-12 mx-auto mb-6 text-teal-200" />
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to Transform Your Parking Experience?
            </h2>
            <p className="text-teal-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
              Join thousands of users who have already made the switch to smart parking. 
              Start your free trial today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" variant="secondary" className="text-lg px-8 shadow-xl hover:scale-105 transition-all duration-300">
                  <Zap className="mr-2 h-5 w-5" />
                  Start Free Trial
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-lg px-8 border-2 border-white text-white hover:bg-white hover:text-teal-600 transition-all duration-300 hover:scale-105">
                Contact Sales
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gradient-to-b from-white to-slate-50 py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Link to="/" className="flex items-center gap-2 mb-4 group">
                <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
                  <Car className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">SmartPark</span>
              </Link>
              <p className="text-muted-foreground text-sm">
                Making parking smarter, one spot at a time.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-teal-600 transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-teal-600 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-teal-600 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-teal-600 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground">
            © 2024 SmartPark. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
