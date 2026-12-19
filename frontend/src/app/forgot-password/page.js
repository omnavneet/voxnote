"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        });
        setLoading(false);
        router.push(`/confirm-password?email=${encodeURIComponent(email)}`);
    };

    return (
        <div className="min-h-screen bg-[#f8f8fc] py-20 flex items-center justify-center px-4">


            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md relative"
            >
                <a href="/sign-in" className="absolute -top-12 left-0 text-sm text-slate-600 hover:text-violet-700 transition-colors">
                    ← Back to sign in
                </a>

                <div className="panel">
                    <h1 className="text-2xl font-medium text-slate-900 mb-2">Reset password</h1>
                    <p className="text-sm text-slate-600 mb-8 font-medium">Enter your email to receive a reset code</p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-600 mb-2 font-medium">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e)}
                                className="w-full px-4 py-3 bg-white/5 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-all font-medium"
                            />
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSubmit}
                            disabled={loading}
                            className="primary !w-full"
                        >
                            {loading ? "Sending..." : "Send Reset Code"}
                        </motion.button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}