import { useState, useEffect } from "react";
import api from "../utils/api";
import { useNotification } from "../context/NotificationContext";
import { FiCopy, FiX, FiLink, FiGlobe, FiLock, FiTrash2, FiCheck, FiExternalLink } from "react-icons/fi";

export default function ShareModal({ open, onClose, file }) {
    const { showNotification } = useNotification();
    const [isPublic, setIsPublic] = useState(true);
    const [shareLinks, setShareLinks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [copiedLink, setCopiedLink] = useState(null);
    const [copiedDirectLink, setCopiedDirectLink] = useState(false);

    useEffect(() => {
        if (open && file) {
            fetchShareLinks();
        }
    }, [open, file]);

    const fetchShareLinks = async () => {
        try {
            const res = await api.get(`/files/share/${file.file_id}`);
            setShareLinks(res.data.links || []);
        } catch (error) {
            console.error("Failed to fetch share links:", error);
        }
    };

    const handleCreateLink = async () => {
        setLoading(true);
        try {
            const res = await api.post("/files/share", {
                file_id: file.file_id,
                is_public: isPublic
            });
            
            showNotification("Share link created successfully!", "success");
            await fetchShareLinks();
        } catch (error) {
            console.error("Failed to create share link:", error);
            showNotification("Failed to create share link", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleCopyLink = (link) => {
        navigator.clipboard.writeText(link.share_link);
        setCopiedLink(link.link_id);
        showNotification("Link copied to clipboard!", "success");
        setTimeout(() => setCopiedLink(null), 2000);
    };

    const handleCopyDirectLink = () => {
        if (file?.source_link) {
            navigator.clipboard.writeText(file.source_link);
            setCopiedDirectLink(true);
            showNotification("Direct Cloudinary link copied! This works on any system.", "success");
            setTimeout(() => setCopiedDirectLink(false), 2000);
        }
    };

    const handleRevokeLink = async (linkId) => {
        if (!confirm("Are you sure you want to revoke this share link?")) return;

        try {
            await api.delete(`/files/share/${linkId}`);
            showNotification("Share link revoked successfully", "success");
            await fetchShareLinks();
        } catch (error) {
            console.error("Failed to revoke share link:", error);
            showNotification("Failed to revoke share link", "error");
        }
    };

    if (!open || !file) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#135bec]/10 rounded-lg flex items-center justify-center">
                            <FiLink className="w-5 h-5 text-[#135bec]" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Share File</h2>
                            <p className="text-sm text-gray-500 truncate max-w-md">{file.name}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <FiX className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <FiExternalLink className="w-4 h-4 text-blue-600" />
                                    <h3 className="text-sm font-semibold text-gray-900">Direct File Link</h3>
                                </div>
                                <p className="text-xs text-gray-600 mb-3">
                                    Direct Cloudinary link - works on any system without login. Share this URL directly.
                                </p>
                                <div className="flex items-center gap-2 bg-white p-2 rounded border border-blue-200">
                                    <input
                                        type="text"
                                        value={file?.source_link || ""}
                                        readOnly
                                        className="flex-1 text-sm text-gray-700 outline-none bg-transparent truncate"
                                    />
                                    <button
                                        onClick={handleCopyDirectLink}
                                        className="p-1.5 hover:bg-blue-100 rounded transition-colors flex-shrink-0"
                                        title="Copy direct link"
                                    >
                                        {copiedDirectLink ? (
                                            <FiCheck className="w-4 h-4 text-green-600" />
                                        ) : (
                                            <FiCopy className="w-4 h-4 text-blue-600" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative mb-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-white px-2 text-xs text-gray-500">Or create a shareable link</span>
                        </div>
                    </div>

                    <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Create Share Link</h3>
                        <div className="flex gap-3 mb-4">
                            <button
                                onClick={() => setIsPublic(true)}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                                    isPublic
                                        ? "border-[#135bec] bg-[#135bec]/10 text-[#135bec]"
                                        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                                }`}
                            >
                                <FiGlobe className="w-5 h-5" />
                                <span className="font-medium">Public Link</span>
                            </button>
                            <button
                                onClick={() => setIsPublic(false)}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                                    !isPublic
                                        ? "border-[#135bec] bg-[#135bec]/10 text-[#135bec]"
                                        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                                }`}
                            >
                                <FiLock className="w-5 h-5" />
                                <span className="font-medium">Private Link</span>
                            </button>
                        </div>
                        <button
                            onClick={handleCreateLink}
                            disabled={loading}
                            className="w-full bg-[#135bec] hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating...
                                </>
                            ) : (
                                "Create Share Link"
                            )}
                        </button>
                    </div>

                    {shareLinks.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-gray-700 mb-3">Active Share Links</h3>
                            <div className="space-y-3">
                                {shareLinks.map((link) => (
                                    <div
                                        key={link.link_id}
                                        className={`p-4 rounded-lg border ${
                                            link.is_expired
                                                ? "bg-gray-50 border-gray-200 opacity-60"
                                                : "bg-gray-50 border-gray-200"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-2">
                                                    {link.is_public ? (
                                                        <FiGlobe className="w-4 h-4 text-green-600 flex-shrink-0" />
                                                    ) : (
                                                        <FiLock className="w-4 h-4 text-orange-600 flex-shrink-0" />
                                                    )}
                                                    <span className="text-xs font-medium text-gray-600">
                                                        {link.is_public ? "Public" : "Private"}
                                                    </span>
                                                    {link.is_expired && (
                                                        <span className="text-xs text-red-600 font-medium">(Expired)</span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 bg-white p-2 rounded border border-gray-200">
                                                    <input
                                                        type="text"
                                                        value={link.share_link}
                                                        readOnly
                                                        className="flex-1 text-sm text-gray-700 outline-none bg-transparent"
                                                    />
                                                    <button
                                                        onClick={() => handleCopyLink(link)}
                                                        className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                                                        title="Copy link"
                                                    >
                                                        {copiedLink === link.link_id ? (
                                                            <FiCheck className="w-4 h-4 text-green-600" />
                                                        ) : (
                                                            <FiCopy className="w-4 h-4 text-gray-600" />
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-2">
                                                    Created: {new Date(link.created_at).toLocaleDateString()}
                                                    {link.expires_at && (
                                                        <> • Expires: {new Date(link.expires_at).toLocaleDateString()}</>
                                                    )}
                                                </p>
                                            </div>
                                            {!link.is_expired && (
                                                <button
                                                    onClick={() => handleRevokeLink(link.link_id)}
                                                    className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                                                    title="Revoke link"
                                                >
                                                    <FiTrash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {shareLinks.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                            <FiLink className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">No share links created yet</p>
                            <p className="text-xs mt-1">Create a link above to share this file</p>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <p className="text-xs text-gray-500 text-center">
                        <strong>Public links</strong> can be accessed by anyone with the link.{" "}
                        <strong>Private links</strong> require authentication.
                    </p>
                </div>
            </div>
        </div>
    );
}

