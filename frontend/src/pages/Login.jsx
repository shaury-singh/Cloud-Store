import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { FiMail, FiEye, FiEyeOff, FiGrid } from "react-icons/fi";
import { FaGoogle, FaFacebook } from "react-icons/fa";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            await login(email, password);
            const urlParams = new URLSearchParams(window.location.search);
            const redirect = urlParams.get("redirect");
            navigate(redirect || "/dashboard");
        } catch (err) {
            setError("Invalid credentials");
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#f6f6f8]">
            <div className="mb-8 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 text-[#135bec]">
                    <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#135bec]/10 text-[#135bec]">
                        <FiGrid className="text-xl" />
                    </div>
                    <h2 className="text-slate-900 text-xl font-bold tracking-tight">CloudStore</h2>
                </div>
            </div>

            <div className="w-full max-w-[480px] bg-white rounded-xl shadow-sm border border-slate-200 p-8 sm:p-10">
              
                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome back</h1>
                    <p className="text-slate-500 text-sm">Please enter your details to sign in.</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-600 text-sm text-center">{error}</p>
                    </div>
                )}

                <form onSubmit={handleLogin} className="flex flex-col gap-5">
                 
                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-900 text-sm font-medium" htmlFor="email">Email address</label>
                        <div className="relative">
                            <input 
                                className="block w-full rounded-lg border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#135bec] focus:ring-[#135bec] h-12 px-4 pr-10 text-sm outline-none transition-all"
                                id="email"
                                name="email"
                                placeholder="name@company.com"
                                required
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                                <FiMail className="text-[20px]" />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                            <label className="text-slate-900 text-sm font-medium" htmlFor="password">Password</label>
                            <a className="text-[#135bec] hover:text-blue-700 text-sm font-medium transition-colors cursor-pointer" href="#">
                                Forgot password?
                            </a>
                        </div>
                        <div className="relative flex items-center">
                            <input 
                                className="block w-full rounded-lg border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#135bec] focus:ring-[#135bec] h-12 pl-4 pr-10 text-sm outline-none transition-all"
                                id="password"
                                name="password"
                                placeholder="Enter your password"
                                required
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button 
                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <FiEyeOff className="text-[20px]" /> : <FiEye className="text-[20px]" />}
                            </button>
                        </div>
                    </div>

                    <button 
                        className="mt-2 flex w-full cursor-pointer items-center justify-center rounded-lg bg-[#135bec] hover:bg-blue-700 text-white h-11 px-4 text-sm font-bold shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#135bec] focus:ring-offset-2"
                        type="submit"
                    >
                        Sign in
                    </button>
                </form>

                <div className="relative mt-8">
                    <div aria-hidden="true" className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center">
                        <span className="bg-white px-2 text-sm text-slate-500">Or continue with</span>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                    <button 
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        type="button"
                    >
                        <FaGoogle className="h-5 w-5" />
                        <span className="hidden sm:inline">Google</span>
                    </button>
                    <button 
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        type="button"
                    >
                        <FaFacebook className="h-5 w-5 text-[#1877F2]" />
                        <span className="hidden sm:inline">Facebook</span>
                    </button>
                </div>

                <div className="mt-8 text-center text-sm">
                    <span className="text-slate-500">Don't have an account?</span>
                    <Link to="/register" className="font-bold text-[#135bec] hover:text-blue-700 transition-colors ml-1">
                        Sign up
                    </Link>
                </div>
            </div>

           
            <div className="mt-8 flex gap-6 text-sm text-slate-500">
                <a className="hover:text-slate-900 transition-colors cursor-pointer" href="#">Help</a>
                <a className="hover:text-slate-900 transition-colors cursor-pointer" href="#">Privacy</a>
                <a className="hover:text-slate-900 transition-colors cursor-pointer" href="#">Terms</a>
            </div>
        </div>
    );
}
