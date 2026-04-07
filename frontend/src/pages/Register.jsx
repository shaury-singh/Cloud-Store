import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiLayers, FiArrowRight, FiShield, FiZap } from "react-icons/fi";
import { FaGoogle } from "react-icons/fa";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [agreeToTerms, setAgreeToTerms] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (!agreeToTerms) {
            setError("Please agree to the Terms of Service and Privacy Policy");
            return;
        }

        try {
            await register(username, email, password);
            navigate("/dashboard");
        } catch (err) {
            setError("Registration failed. Try again.");
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#f6f6f8] text-[#0d121b]">
            <header className="w-full border-b border-[#e7ebf3] bg-white">
                <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-[#135bec] rounded-lg text-white">
                            <FiLayers className="text-[20px]" />
                        </div>
                        <h1 className="text-lg font-bold tracking-tight text-[#0d121b]">CloudStore</h1>
                    </div>
                    <Link 
                        to="/login"
                        className="text-sm font-medium text-[#4c669a] hover:text-[#135bec] transition-colors flex items-center gap-1"
                    >
                        <span className="hidden sm:inline">Already have an account?</span>
                        <span className="text-[#135bec] font-bold">Log in</span>
                    </Link>
                </div>
            </header>
  
            <main className="flex-1 flex justify-center items-center p-6">
                <div className="w-full max-w-[960px] flex flex-col md:flex-row bg-white rounded-xl shadow-sm border border-[#e7ebf3] overflow-hidden min-h-[600px]">
                   
                    <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
                        <div className="max-w-[400px] mx-auto w-full">
                            <div className="mb-8">
                                <h2 className="text-3xl font-black tracking-tight text-[#0d121b] mb-2">Create an account</h2>
                                <p className="text-[#4c669a] text-base">Start your 30-day free trial today.</p>
                            </div>

                            {error && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-600 text-sm">{error}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <button 
                                    className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-[#cfd7e7] hover:bg-[#f8f9fc] transition-colors text-sm font-bold text-[#0d121b]"
                                    type="button"
                                >
                                    <FaGoogle className="w-5 h-5" />
                                    <span>Google</span>
                                </button>
                                <button 
                                    className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-[#cfd7e7] hover:bg-[#f8f9fc] transition-colors text-sm font-bold text-[#0d121b]"
                                    type="button"
                                >
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.55 1.84-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                                    </svg>
                                    <span>Apple</span>
                                </button>
                            </div>

                            <div className="relative mb-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-[#e7ebf3]"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white text-[#4c669a]">Or continue with email</span>
                                </div>
                            </div>

                            <form onSubmit={handleRegister} className="space-y-5">
                                <label className="block">
                                    <span className="text-[#0d121b] text-sm font-bold mb-1.5 block">Full Name</span>
                                    <input 
                                        className="w-full h-11 px-3 rounded-lg border border-[#cfd7e7] bg-white text-[#0d121b] placeholder:text-[#94a3b8] focus:border-[#135bec] focus:ring-1 focus:ring-[#135bec] outline-none transition-all text-sm"
                                        placeholder="Enter your full name"
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                    />
                                </label>

                                <label className="block">
                                    <span className="text-[#0d121b] text-sm font-bold mb-1.5 block">Email Address</span>
                                    <input 
                                        className="w-full h-11 px-3 rounded-lg border border-[#cfd7e7] bg-white text-[#0d121b] placeholder:text-[#94a3b8] focus:border-[#135bec] focus:ring-1 focus:ring-[#135bec] outline-none transition-all text-sm"
                                        placeholder="name@example.com"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </label>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <label className="block relative">
                                        <span className="text-[#0d121b] text-sm font-bold mb-1.5 block">Password</span>
                                        <div className="relative">
                                            <input 
                                                className="w-full h-11 px-3 pr-10 rounded-lg border border-[#cfd7e7] bg-white text-[#0d121b] placeholder:text-[#94a3b8] focus:border-[#135bec] focus:ring-1 focus:ring-[#135bec] outline-none transition-all text-sm"
                                                placeholder="••••••••"
                                                type={showPassword ? "text" : "password"}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                required
                                            />
                                            <button 
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#0d121b]"
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ? <FiEyeOff className="text-[18px]" /> : <FiEye className="text-[18px]" />}
                                            </button>
                                        </div>
                                    </label>

                                    <label className="block relative">
                                        <span className="text-[#0d121b] text-sm font-bold mb-1.5 block">Confirm</span>
                                        <div className="relative">
                                            <input 
                                                className="w-full h-11 px-3 pr-10 rounded-lg border border-[#cfd7e7] bg-white text-[#0d121b] placeholder:text-[#94a3b8] focus:border-[#135bec] focus:ring-1 focus:ring-[#135bec] outline-none transition-all text-sm"
                                                placeholder="••••••••"
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                required
                                            />
                                            <button 
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#0d121b]"
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            >
                                                {showConfirmPassword ? <FiEyeOff className="text-[18px]" /> : <FiEye className="text-[18px]" />}
                                            </button>
                                        </div>
                                    </label>
                                </div>

                                <div className="flex items-start gap-3 mt-2">
                                    <input 
                                        className="mt-1 w-4 h-4 text-[#135bec] bg-[#f8f9fc] border-[#cfd7e7] rounded focus:ring-[#135bec]"
                                        id="terms"
                                        type="checkbox"
                                        checked={agreeToTerms}
                                        onChange={(e) => setAgreeToTerms(e.target.checked)}
                                    />
                                    <label className="text-sm text-[#4c669a]" htmlFor="terms">
                                        I agree to the <a className="text-[#135bec] hover:underline" href="#">Terms of Service</a> and <a className="text-[#135bec] hover:underline" href="#">Privacy Policy</a>.
                                    </label>
                                </div>

                                <button 
                                    className="w-full h-11 mt-4 bg-[#135bec] hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                                    type="submit"
                                >
                                    <span>Create Account</span>
                                    <FiArrowRight className="text-[18px]" />
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="hidden md:flex flex-col items-center justify-center w-[40%] bg-[#135bec]/5 border-l border-[#e7ebf3] p-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-32 bg-[#135bec]/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                        <div className="absolute bottom-0 left-0 p-24 bg-blue-400/10 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
                        <div className="relative z-10 max-w-[280px] text-center">
                            <div className="bg-white p-6 rounded-2xl shadow-lg mb-8 rotate-3 hover:rotate-0 transition-transform duration-500 border border-[#e7ebf3]">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4 mx-auto">
                                    <FiShield className="text-xl" />
                                </div>
                                <h3 className="font-bold text-[#0d121b] text-lg mb-2">Secure & Private</h3>
                                <p className="text-sm text-[#4c669a]">Your data is encrypted and safe with us. We prioritize your privacy above all else.</p>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-lg -rotate-3 hover:rotate-0 transition-transform duration-500 border border-[#e7ebf3]">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-4 mx-auto">
                                    <FiZap className="text-xl" />
                                </div>
                                <h3 className="font-bold text-[#0d121b] text-lg mb-2">Lightning Fast</h3>
                                <p className="text-sm text-[#4c669a]">Experience seamless performance and instant updates across all your devices.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="py-6 text-center text-sm text-[#4c669a]">
                <p>© 2024 CloudStore Inc. All rights reserved.</p>
            </footer>
        </div>
    );
}
