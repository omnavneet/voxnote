"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { User, Lock, Trash2, Mail } from "lucide-react";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [status, setStatus] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [changing, setChanging] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, { credentials: "include" })
            .then((res) => res.json())
            .then(setUser)
            .catch(console.error);
    }, []);

    const changePassword = async () => {
        if (changing) return;

        setChanging(true);
        setStatus("");

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/change-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ oldPassword, newPassword }),
            });

            const data = await res.json();

            if (!res.ok) {
                setStatus(data.error || "Failed to change password");
                setChanging(false);
                return;
            }

            setStatus("Password updated successfully!");
            setOldPassword("");
            setNewPassword("");
        } catch (err) {
            setStatus("Failed to change password");
        } finally {
            setChanging(false);
        }
    };

    const deleteAccount = async () => {
        if (deleting) return;

        setDeleting(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/delete-user`, {
                method: "DELETE",
                credentials: "include",
            });

            if (!res.ok) {
                setStatus("Failed to delete account");
                setDeleting(false);
                return;
            }

            window.location.href = "/sign-in";
        } catch (err) {
            setStatus("Failed to delete account");
            setDeleting(false);
        }
    };

    if (!user) return null;

    return (
        <div className="h-[calc(100vh-200px)] md:h-screen flex justify-center px-4 md:px-6 py-4 md:py-8">
            <div className="w-full max-w-md space-y-6">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#24233C] flex items-center justify-center ">
                        <User size={32} className="text-[#F8F8FC]" strokeWidth={2} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-[#24233C]  leading-none">Settings</h1>
                        <p className="text-sm font-bold text-[#24233C]/60 mt-1">Manage your account</p>
                    </div>
                </div>

                <div className="bg-[#EFECFF] border border-[#e6e5ee] rounded-3xl p-6  relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10">
                        <Mail size={80} className="text-[#24233C]" />
                    </div>
                    <p className="text-xs  text-[#24233C] mb-2 font-bold">
                        Email Address
                    </p>
                    <p className="text-lg text-[#24233C] font-bold break-all relative z-10">{user.user.email}</p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#e6e5ee] rounded-3xl p-6 md:p-8 space-y-5 ">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-[#24233C] rounded-lg">
                            <Lock size={18} className="text-[#FFFFFF]" strokeWidth={2.5} />
                        </div>
                        <h2 className="text-lg font-bold text-[#24233C] ">Security</h2>
                    </div>

                    <div className="space-y-3">
                        <input
                            type="password"
                            placeholder="Current password"
                            className="w-full text-base px-4 py-3 bg-[#F8F8FC] border border-[#e6e5ee] rounded-xl focus:outline-none focus: placeholder:text-[#24233C]/40 text-[#24233C] font-bold transition-all"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                        />

                        <input
                            type="password"
                            placeholder="New password"
                            className="w-full text-base px-4 py-3 bg-[#F8F8FC] border border-[#e6e5ee] rounded-xl focus:outline-none focus: placeholder:text-[#24233C]/40 text-[#24233C] font-bold transition-all"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && !changing && changePassword()}
                        />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98, y: 0 }}
                        onClick={changePassword}
                        disabled={changing}
                        className="w-full px-6 py-4 text-sm bg-[#C6BFFA] border border-[#e6e5ee] rounded-xl  transition-all text-[#24233C] font-bold  disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
                    >
                        {changing ? "Saving..." : "Update Password"}
                    </motion.button>

                    <div className="border-t-2 border-[#24233C]/10 pt-4 mt-4">
                        {showDeleteConfirm ? (
                            <div className="space-y-4">
                                <div className="p-4 rounded-xl bg-[#BD3654]/10 border-2 border-[#BD3654]">
                                    <p className="text-sm text-[#BD3654] font-bold text-center">Are you sure? This cannot be undone.</p>
                                </div>
                                <div className="flex gap-3">
                                    <motion.button
                                        whileHover={{ scale: 1.02, y: -2 }}
                                        whileTap={{ scale: 0.98, y: 0 }}
                                        onClick={deleteAccount}
                                        disabled={deleting}
                                        className="flex-1 px-4 py-3 text-sm bg-[#BD3654] border border-[#e6e5ee] rounded-xl  transition-all text-white font-bold disabled:opacity-50"
                                    >
                                        {deleting ? "..." : "Yes, Delete"}
                                    </motion.button>
                                    <motion.button
                                        whileHover={{ scale: 1.02, y: -2 }}
                                        whileTap={{ scale: 0.98, y: 0 }}
                                        onClick={() => !deleting && setShowDeleteConfirm(false)}
                                        className="flex-1 px-4 py-3 text-sm bg-[#F8F8FC] border border-[#e6e5ee] rounded-xl  transition-all text-[#24233C] font-bold uppercase"
                                    >
                                        Cancel
                                    </motion.button>
                                </div>
                            </div>
                        ) : (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowDeleteConfirm(true)}
                                className="w-full flex items-center justify-center gap-2 px-6 py-3 text-sm border-2 border-transparent hover:border-[#BD3654] rounded-xl text-[#BD3654]/80 hover:text-[#BD3654] hover:bg-[#BD3654]/5 font-bold transition-all"
                            >
                                <Trash2 size={16} strokeWidth={2.5} />
                                Delete Account
                            </motion.button>
                        )}
                    </div>

                    <AnimatePresence>
                        {status && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className={`p-4 rounded-xl text-sm font-bold text-center border-2 ${status.includes("successfully")
                                        ? "bg-[#EFECFF] border-[#24233C] text-[#24233C] "
                                        : "bg-[#BD3654] border-[#24233C] text-white "
                                    }`}
                            >
                                {status}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}