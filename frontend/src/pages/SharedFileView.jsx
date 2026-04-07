import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { FiDownload, FiFile, FiImage, FiVideo, FiMusic, FiFileText, FiLock, FiGlobe } from "react-icons/fi";
import { FaFilePdf } from "react-icons/fa";

export default function SharedFileView() {
    const { share_token } = useParams();
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [requiresAuth, setRequiresAuth] = useState(false);

    useEffect(() => {
        fetchSharedFile();
    }, [share_token]);

    const fetchSharedFile = async () => {
        try {
            const res = await api.get(`/files/shared/${share_token}`);
            setFile(res.data.file);
        } catch (err) {
            console.error("Failed to fetch shared file:", err);
            const errorData = err.response?.data;
            const errorMessage = errorData?.error || "Failed to load shared file";
            
            setError(errorMessage);
            
            if (errorData?.requires_auth || err.response?.status === 401) {
                setRequiresAuth(true);
                // Redirect to login after a short delay
                setTimeout(() => {
                    navigate(`/login?redirect=/shared/${share_token}`);
                }, 2000);
            }
        } finally {
            setLoading(false);
        }
    };

    const getFileIcon = () => {
        if (!file) return <FiFile className="w-16 h-16 text-gray-400" />;
        
        if (file.file_type.includes("image")) {
            return <FiImage className="w-16 h-16 text-blue-500" />;
        }
        if (file.file_type.includes("pdf")) {
            return <FaFilePdf className="w-16 h-16 text-red-500" />;
        }
        if (file.file_type.includes("video")) {
            return <FiVideo className="w-16 h-16 text-purple-500" />;
        }
        if (file.file_type.includes("audio")) {
            return <FiMusic className="w-16 h-16 text-green-500" />;
        }
        return <FiFileText className="w-16 h-16 text-gray-500" />;
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#135bec] mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading shared file...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FiLock className="w-8 h-8 text-red-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        {requiresAuth ? "Authentication Required" : "Access Denied"}
                    </h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    {requiresAuth && (
                        <p className="text-sm text-gray-500 mb-4">
                            Redirecting to login page...
                        </p>
                    )}
                    <button
                        onClick={() => navigate(`/login?redirect=/shared/${share_token}`)}
                        className="inline-block bg-[#135bec] hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    if (!file) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-8">
                    <div className="flex items-center gap-3 mb-6">
                        {file.is_public ? (
                            <FiGlobe className="w-6 h-6 text-green-600" />
                        ) : (
                            <FiLock className="w-6 h-6 text-orange-600" />
                        )}
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Shared File</h1>
                            <p className="text-sm text-gray-500">
                                {file.is_public ? "Public link" : "Private link"}
                            </p>
                        </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-6 mb-6">
                        <div className="flex items-center gap-6">
                            <div className="flex-shrink-0">
                                {getFileIcon()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="text-xl font-semibold text-gray-900 mb-2 truncate">
                                    {file.name}
                                </h2>
                                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                    <span>Size: {formatFileSize(file.size)}</span>
                                    <span>Type: {file.file_type || "Unknown"}</span>
                                    <span>
                                        Uploaded: {new Date(file.uploaded_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => window.open(file.source_link, "_blank")}
                            className="flex-1 bg-[#135bec] hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                        >
                            <FiDownload className="w-5 h-5" />
                            Download File
                        </button>
                        <button
                            onClick={() => window.open(file.source_link, "_blank")}
                            className="px-6 py-3 border-2 border-gray-300 hover:border-gray-400 text-gray-700 rounded-lg font-semibold transition-colors"
                        >
                            Open in New Tab
                        </button>
                    </div>

                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-800">
                            <strong>Note:</strong> This file has been shared with you. 
                            {file.is_public 
                                ? " Anyone with this link can access it."
                                : " This is a private share link."
                            }
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

