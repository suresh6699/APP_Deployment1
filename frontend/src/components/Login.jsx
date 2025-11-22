import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Upload, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [buttonClicked, setButtonClicked] = useState(false);
  const [ripples, setRipples] = useState([]);
  const [backgroundImage, setBackgroundImage] = useState(
    localStorage.getItem('finance_app_bg') || ''
  );

  // Load saved credentials on component mount
  useEffect(() => {
    const savedUsername = localStorage.getItem('saved_username');
    const savedPassword = localStorage.getItem('saved_password');
    const savedRememberMe = localStorage.getItem('remember_me') === 'true';

    if (savedRememberMe && savedUsername && savedPassword) {
      setUsername(savedUsername);
      setPassword(savedPassword);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Please enter username and password');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await login(username, password);
      
      // Save credentials if remember me is checked
      if (rememberMe) {
        localStorage.setItem('saved_username', username);
        localStorage.setItem('saved_password', password);
        localStorage.setItem('remember_me', 'true');
      } else {
        // Clear saved credentials if remember me is not checked
        localStorage.removeItem('saved_username');
        localStorage.removeItem('saved_password');
        localStorage.removeItem('remember_me');
      }
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleButtonClick = (e) => {
    setButtonClicked(true);
    
    // Create ripple effect
    const button = e.currentTarget;
    const rect = button.getBoundingClientRect();
    const ripple = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      id: Date.now()
    };
    
    setRipples(prev => [...prev, ripple]);
    
    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== ripple.id));
    }, 600);
    
    setTimeout(() => setButtonClicked(false), 200);
    handleLogin();
  };

  const handleBackgroundChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const dataUrl = event.target.result;
          localStorage.setItem('finance_app_bg', dataUrl);
          setBackgroundImage(dataUrl);
        } catch (err) {
          alert('Image too large to save');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRememberMeChange = (e) => {
    const checked = e.target.checked;
    setRememberMe(checked);
    
    // If unchecked, clear saved credentials immediately
    if (!checked) {
      localStorage.removeItem('saved_username');
      localStorage.removeItem('saved_password');
      localStorage.removeItem('remember_me');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      {backgroundImage ? (
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${backgroundImage})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat'
          }}
        />
      ) : (
        <div 
          className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 25%, #ec4899 50%, #6366f1 75%, #06b6d4 100%)',
            backgroundSize: '400% 400%',
            animation: 'gradientShift 15s ease infinite'
          }}
        />
      )}

      {/* Floating Animated Shapes */}
      {!backgroundImage && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          {/* Large circles */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/30 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-400/40 rounded-full blur-3xl animate-float-delayed" />
          <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-cyan-400/35 rounded-full blur-2xl animate-float-slow" />
          
          {/* Medium circles */}
          <div className="absolute top-1/3 left-1/2 w-48 h-48 bg-pink-400/30 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-1/3 left-1/3 w-56 h-56 bg-blue-400/35 rounded-full blur-2xl animate-float-delayed" />
          
          {/* Small floating dots */}
          <div className="absolute top-20 left-1/3 w-6 h-6 bg-white/60 rounded-full animate-float-up shadow-lg shadow-white/20" />
          <div className="absolute top-40 right-1/4 w-5 h-5 bg-cyan-300/70 rounded-full animate-float-up-delayed shadow-lg shadow-cyan-300/30" />
          <div className="absolute bottom-32 left-1/4 w-7 h-7 bg-purple-300/60 rounded-full animate-float-up-slow shadow-lg shadow-purple-300/20" />
          <div className="absolute top-1/3 right-1/2 w-5 h-5 bg-pink-300/70 rounded-full animate-float-up shadow-lg shadow-pink-300/30" style={{ animationDelay: '2s' }} />
          <div className="absolute top-2/3 left-2/3 w-4 h-4 bg-blue-300/60 rounded-full animate-float-up-delayed shadow-lg shadow-blue-300/20" />
          <div className="absolute bottom-1/2 right-1/4 w-6 h-6 bg-indigo-300/70 rounded-full animate-float-up-slow shadow-lg shadow-indigo-300/30" style={{ animationDelay: '3s' }} />
        </div>
      )}

      {/* Browse & Reset Buttons - Top Left Corner */}
      <div className="absolute top-2 left-2 md:top-4 md:left-4 z-20 flex gap-1 md:gap-2">
        {/* Browse Button */}
        <label htmlFor="bg-upload" className="cursor-pointer">
          <div className="group bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-lg border border-white/30 rounded-lg px-2 py-1 md:px-3 md:py-1.5 hover:from-gray-800/90 hover:to-gray-700/90 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105">
            <div className="flex items-center space-x-1 md:space-x-1.5">
              <div className="w-4 h-4 md:w-5 md:h-5 rounded-md bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-all duration-300">
                <Upload className="w-2.5 h-2.5 md:w-3 md:h-3 text-white" />
              </div>
              <span className="text-white font-medium text-[10px] md:text-xs">Browse</span>
            </div>
          </div>
          <input
            id="bg-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleBackgroundChange}
          />
        </label>

        {/* Reset Button - Only show when image is uploaded */}
        {backgroundImage && (
          <button
            onClick={() => {
              localStorage.removeItem('finance_app_bg');
              setBackgroundImage('');
            }}
            className="group bg-gradient-to-br from-red-600/80 to-red-700/80 backdrop-blur-lg border border-red-400/30 rounded-lg px-2 py-1 md:px-3 md:py-1.5 hover:from-red-500/90 hover:to-red-600/90 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
          >
            <div className="flex items-center space-x-1 md:space-x-1.5">
              <div className="w-4 h-4 md:w-5 md:h-5 rounded-md bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-all duration-300">
                <svg className="w-2.5 h-2.5 md:w-3 md:h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <span className="text-white font-medium text-[10px] md:text-xs">Reset</span>
            </div>
          </button>
        )}
      </div>

      {/* Login Form - Responsive Positioning */}
      <div className="w-full flex items-center justify-center md:justify-end md:pr-8 lg:pr-16 px-4 sm:px-6 md:px-8 relative z-10">
        <div className="w-full max-w-[90%] sm:max-w-md md:max-w-lg lg:max-w-md">
          {/* Glassmorphism Card Container */}
          <div className="relative">
            {/* Glow effect behind card */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/50 via-purple-500/50 to-pink-500/50 rounded-2xl md:rounded-3xl blur-2xl md:blur-3xl transform scale-105 animate-pulse-glow" />
            
            {/* Main Card */}
            <div className="relative bg-white/20 backdrop-blur-2xl rounded-2xl md:rounded-3xl p-6 sm:p-8 md:p-10 lg:p-8 border border-white/30 shadow-2xl overflow-visible">
              {/* Animated gradient border */}
              <div className="absolute inset-0 rounded-2xl md:rounded-3xl overflow-hidden">
                <div className="absolute inset-[-2px] bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 opacity-60 blur-sm animate-border-glow" />
              </div>

              {/* Inner shadow for depth */}
              <div className="absolute inset-2 rounded-2xl md:rounded-3xl bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              
              <div className="relative z-10 overflow-visible">
                {/* Logo and Brand */}
                <div className="mb-4 md:mb-6">
                  {/* Logo - Centered */}
                  <div className="flex justify-center mb-3 md:mb-4">
                    <div className="relative">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 flex items-center justify-center shadow-2xl shadow-purple-500/60 transform hover:scale-110 transition-transform duration-300 border-2 md:border-4 border-white/40">
                        <svg className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 text-white drop-shadow-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 3v18h18" />
                          <path d="M18 17V9" />
                          <path d="M13 17V5" />
                          <path d="M8 17v-3" />
                        </svg>
                      </div>
                      {/* Animated ring around logo */}
                      <div className="absolute inset-0 rounded-full border-2 border-white/60 animate-ping opacity-75"></div>
                      <div className="absolute inset-0 rounded-full border-2 border-purple-300/50 animate-ping opacity-60" style={{ animationDelay: '0.5s' }}></div>
                    </div>
                  </div>
                  
                  {/* Title - Centered */}
                  <div className="text-center mb-4 md:mb-6">
                    <span className="text-2xl sm:text-3xl md:text-4xl font-bold drop-shadow-2xl tracking-tight block leading-tight mb-1">
                      <span className="bg-gradient-to-r from-white via-blue-100 to-white text-transparent bg-clip-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.8)]">
                        Smart
                      </span>
                      <span className="bg-gradient-to-r from-white via-purple-100 to-white text-transparent bg-clip-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.8)]">
                        Log
                      </span>
                    </span>
                    <span className="text-[10px] sm:text-xs text-white font-semibold tracking-widest block drop-shadow-lg">FINANCE TRACKER</span>
                  </div>
                  
                  <div className="mb-4 md:mb-6 overflow-visible">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-3 md:mb-4 text-center">
                      <span className="text-white drop-shadow-[0_2px_20px_rgba(255,255,255,0.8)]" style={{ 
                        fontFamily: "'Poppins', sans-serif", 
                        letterSpacing: '0.05em'
                      }}>
                        Welcome
                      </span>
                    </h1>
                    <div className="flex items-center justify-center space-x-2 md:space-x-3">
                      <div className="h-0.5 md:h-1 w-16 md:w-24 bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-full shadow-lg shadow-white/30"></div>
                      <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-white animate-pulse shadow-xl shadow-white/80"></div>
                      <div className="h-0.5 md:h-1 w-16 md:w-24 bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-full shadow-lg shadow-white/30"></div>
                    </div>
                  </div>
                </div>

                {/* Login Form */}
                <div className="space-y-4 md:space-y-5">
                  {error && (
                    <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/50 text-white px-3 py-2 md:px-4 md:py-3 rounded-xl text-sm">
                      {error}
                    </div>
                  )}
                  
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl opacity-0 group-hover:opacity-30 blur-md transition-opacity duration-300" />
                    <Input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="relative w-full bg-white/98 backdrop-blur-sm border-2 border-white/50 text-gray-900 placeholder:text-gray-500 h-12 sm:h-14 px-4 sm:px-5 rounded-xl shadow-2xl focus:bg-white focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all duration-200 hover:shadow-2xl hover:border-white/70 font-medium text-sm sm:text-base"
                      placeholder="admin"
                      onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl opacity-0 group-hover:opacity-30 blur-md transition-opacity duration-300" />
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-white/98 backdrop-blur-sm border-2 border-white/50 text-gray-900 placeholder:text-gray-500 h-12 sm:h-14 px-4 sm:px-5 pr-12 rounded-xl shadow-2xl focus:bg-white focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-all duration-200 hover:shadow-2xl hover:border-white/70 font-medium text-sm sm:text-base"
                        placeholder="••••••••••••"
                        onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-start">
                    <label className="flex items-center space-x-2 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={rememberMe}
                        onChange={handleRememberMeChange}
                        className="w-4 h-4 sm:w-5 sm:h-5 rounded border-2 border-white/50 text-purple-600 focus:ring-purple-500 focus:ring-offset-0 bg-white/40 cursor-pointer shadow-lg" 
                      />
                      <span className="text-white text-xs sm:text-sm group-hover:text-white/90 transition-colors font-semibold drop-shadow-lg">Remember me</span>
                    </label>
                  </div>

                  {/* Enhanced Button with Next-Level Click Effects */}
                  <div className="relative group">
                    {/* Outer glow - pulsing */}
                    <div className="absolute -inset-1 bg-blue-600 rounded-xl opacity-70 group-hover:opacity-90 blur-xl transition-all duration-300 shadow-2xl group-hover:blur-2xl animate-pulse-slow" />
                    
                    {/* Button container with perspective */}
                    <div className="relative" style={{ perspective: '1000px' }}>
                      <Button
                        onClick={handleButtonClick}
                        disabled={loading}
                        className={`
                          relative w-full h-14 sm:h-16 rounded-xl overflow-hidden
                          bg-blue-600 hover:bg-blue-700
                          text-white font-bold text-base sm:text-lg md:text-xl tracking-wide
                          border-2 border-white/30
                          shadow-2xl hover:shadow-blue-500/50
                          transition-all duration-300
                          disabled:opacity-50 disabled:cursor-not-allowed
                          ${buttonClicked ? 'scale-95' : 'hover:scale-[1.02]'}
                          ${loading ? 'animate-pulse' : ''}
                        `}
                        style={{
                          transform: buttonClicked ? 'scale(0.95) rotateX(5deg)' : '',
                          transformStyle: 'preserve-3d',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                      >
                        {/* Shimmer effect overlay */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                        
                        {/* Ripple effects */}
                        {ripples.map(ripple => (
                          <span
                            key={ripple.id}
                            className="absolute rounded-full bg-white/50 animate-ripple"
                            style={{
                              left: ripple.x,
                              top: ripple.y,
                              width: '20px',
                              height: '20px',
                              transform: 'translate(-50%, -50%)',
                              pointerEvents: 'none'
                            }}
                          />
                        ))}
                        
                        {/* Button text with icon */}
                        <span className="relative z-10 flex items-center justify-center space-x-2 sm:space-x-3">
                          {loading ? (
                            <>
                              <svg className="animate-spin h-5 w-5 sm:h-6 sm:w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span className="text-base sm:text-lg font-bold">Signing In...</span>
                            </>
                          ) : (
                            <>
                              <span className="text-lg sm:text-xl font-bold drop-shadow-lg">Sign In</span>
                              <svg className="w-5 h-5 sm:w-6 sm:h-6 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                              </svg>
                            </>
                          )}
                        </span>
                        
                        {/* Bottom shine effect */}
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30 opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                      </Button>
                    </div>
                    
                    {/* Success particles effect placeholder */}
                    {buttonClicked && !loading && (
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-cyan-300 rounded-full animate-particle-1" />
                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-blue-300 rounded-full animate-particle-2" />
                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-sky-300 rounded-full animate-particle-3" />
                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-indigo-300 rounded-full animate-particle-4" />
                      </div>
                    )}
                  </div>
                </div>
                
                <p className="text-white text-xs sm:text-sm text-center mt-4 md:mt-6 drop-shadow-lg font-semibold">Click "Sign In" to enter your dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-20px) translateX(10px); }
          50% { transform: translateY(-10px) translateX(-10px); }
          75% { transform: translateY(-15px) translateX(5px); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-15px) translateX(-10px); }
          50% { transform: translateY(-25px) translateX(10px); }
          75% { transform: translateY(-10px) translateX(-5px); }
        }
        
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(5deg); }
        }
        
        @keyframes float-up {
          0% { transform: translateY(0px); opacity: 0.3; }
          50% { opacity: 0.6; }
          100% { transform: translateY(-100vh); opacity: 0; }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.5; transform: scale(1.05); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
        
        @keyframes border-glow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        @keyframes ripple {
          0% {
            width: 20px;
            height: 20px;
            opacity: 1;
          }
          100% {
            width: 300px;
            height: 300px;
            opacity: 0;
          }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.9; }
          50% { opacity: 1; }
        }

        @keyframes particle-1 {
          0% { transform: translate(-50%, -50%) translate(0, 0); opacity: 1; }
          100% { transform: translate(-50%, -50%) translate(-40px, -60px); opacity: 0; }
        }

        @keyframes particle-2 {
          0% { transform: translate(-50%, -50%) translate(0, 0); opacity: 1; }
          100% { transform: translate(-50%, -50%) translate(40px, -60px); opacity: 0; }
        }

        @keyframes particle-3 {
          0% { transform: translate(-50%, -50%) translate(0, 0); opacity: 1; }
          100% { transform: translate(-50%, -50%) translate(-60px, 40px); opacity: 0; }
        }

        @keyframes particle-4 {
          0% { transform: translate(-50%, -50%) translate(0, 0); opacity: 1; }
          100% { transform: translate(-50%, -50%) translate(60px, 40px); opacity: 0; }
        }
        
        .animate-float {
          animation: float 20s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float-delayed 25s ease-in-out infinite;
        }
        
        .animate-float-slow {
          animation: float-slow 30s ease-in-out infinite;
        }
        
        .animate-float-up {
          animation: float-up 15s linear infinite;
        }
        
        .animate-float-up-delayed {
          animation: float-up 18s linear infinite;
          animation-delay: 3s;
        }
        
        .animate-float-up-slow {
          animation: float-up 20s linear infinite;
        }
        
        .animate-pulse-glow {
          animation: pulse-glow 4s ease-in-out infinite;
        }
        
        .animate-border-glow {
          animation: border-glow 8s linear infinite;
        }

        .animate-ripple {
          animation: ripple 0.6s ease-out forwards;
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .animate-particle-1 {
          animation: particle-1 0.6s ease-out forwards;
        }

        .animate-particle-2 {
          animation: particle-2 0.6s ease-out forwards;
        }

        .animate-particle-3 {
          animation: particle-3 0.6s ease-out forwards;
        }

        .animate-particle-4 {
          animation: particle-4 0.6s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Login;
