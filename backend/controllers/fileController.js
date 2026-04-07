const { pool } = require("../db/db");
const cloudinary = require("../config/cloudinary");

const extractPublicId = (cloudinaryUrl) => {
    try {
        const { pathname } = new URL(cloudinaryUrl);
        const segments = pathname.split("/").filter(Boolean);
        const uploadIndex = segments.indexOf("upload");
        if (uploadIndex === -1) return null;

        const remainder = segments.slice(uploadIndex + 1);
        if (remainder[0] && /^v\d+$/.test(remainder[0])) remainder.shift();
        if (!remainder.length) return null;

        const lastSegment = remainder.pop() || "";
        const lastWithoutExt = lastSegment.replace(/\.[^/.]+$/, "");
        remainder.push(lastWithoutExt);

        return remainder.join("/");
    } catch (error) {
        console.error("Failed to extract Cloudinary public_id:", error);
        return null;
    }
};

async function uploadFile(req, res) {
    const user_id = req.user.user_id;
    let folder_id = req.body.folder_id;

    if (!folder_id || folder_id === "root") {
        folder_id = null;
    }

    if (!req.file)
        return res.status(400).json({ error: "No file uploaded" });

    try {
        const fileName = req.file.originalname;
        const size = req.file.size;
        const fileType = req.file.mimetype;

        const cloudUrl = req.file.path;

        const [result] = await pool.query(
            `INSERT INTO files (user_id, folder_id, name, file_type, source_link, size)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [user_id, folder_id || null, fileName, fileType, cloudUrl, size]
        );

        await pool.query(
            "UPDATE users SET storage_used = storage_used + ? WHERE user_id = ?",
            [size, user_id]
        );

        return res.status(201).json({
            file_id: result.insertId,
            name: fileName,
            url: cloudUrl,
            size,
            folder_id: folder_id || null
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Upload failed" });
    }
}

async function listFiles(req, res) {
    const user_id = req.user.user_id;
    const rawFolderId = req.params.folder_id;
    const folderId = rawFolderId === "root" ? null : rawFolderId;

    try {
        const query =
            folderId === null
                ? "SELECT * FROM files WHERE user_id = ? AND folder_id IS NULL"
                : "SELECT * FROM files WHERE user_id = ? AND folder_id = ?";
        const params = folderId === null ? [user_id] : [user_id, folderId];

        const [files] = await pool.query(query, params);

        return res.json(files);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Server error" });
    }
}

async function deleteFile(req, res) {
    const user_id = req.user.user_id;
    const { file_id } = req.params;

    try {
        const [rows] = await pool.query(
            "SELECT source_link, size FROM files WHERE file_id = ? AND user_id = ?",
            [file_id, user_id]
        );

        if (!rows.length) return res.status(404).json({ error: "File not found" });

        const file = rows[0];

        const publicId = extractPublicId(file.source_link);
        if (!publicId) {
            return res.status(500).json({ error: "Invalid Cloudinary public_id" });
        }

        await cloudinary.uploader.destroy(publicId, {
            resource_type: "raw"
        });

        await pool.query("DELETE FROM files WHERE file_id = ?", [file_id]);

        await pool.query(
            "UPDATE users SET storage_used = storage_used - ? WHERE user_id = ?",
            [file.size, user_id]
        );

        return res.json({ success: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Delete failed" });
    }
}

async function moveFile(req,res){
    const user_id = req.user.user_id;
    const {file_id, target_folder_id} = req.body;
    const destinationFolderId = target_folder_id === "root" ? null : target_folder_id;

    if(!file_id || destinationFolderId === undefined){
        return res.status(400).json({error: "file_id and target_folder_id required"});
    }

    try{
        const [rows] = await pool.query(
            "SELECT * FROM files WHERE file_id = ? AND user_id = ?",
            [file_id,user_id]
        );

        if(!rows.length) return res.status(404).json({error: "File not found"});

        if (destinationFolderId) {
            const [folderRows] = await pool.query(
                "SELECT folder_id FROM folders WHERE folder_id = ? AND user_id = ?",
                [destinationFolderId, user_id]
            );

            if (!folderRows.length) {
                return res.status(404).json({ error: "Target folder not found" });
            }
        }

        await pool.query(
            "UPDATE files SET folder_id = ? WHERE file_id = ? AND user_id = ?",
            [destinationFolderId, file_id, user_id]
        );

        res.json({
            success: true,
            message: "File moved successfully"
        });
    }catch(err){
        console.error(err);
        return res.status(500).json({error:"Server error"});
    }
}

async function renameFile(req,res){
    const user_id = req.user.user_id;
    const {file_id, new_name} = req.body;

    if(!file_id || !new_name || typeof new_name !== "string" || !new_name.trim()) {
        return res.status(400).json({error: "Valid file_id and new_name are required"});
    }

    try{
        const [result] = await pool.query(
            "UPDATE files SET name = ? WHERE file_id = ? AND user_id = ?",
            [new_name.trim(), file_id, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "File not found" });
        }

        res.json({
            success: true,
            message: "File renamed"
        })
    }catch(err){
        console.error(err);
        return res.status(500).json({error: "Server error"});
    }
}

async function searchFiles(req, res) {

    const user_id = req.user.user_id;
    let { query, type, folder_id } = req.query;

    try {
        let sql = "SELECT * FROM files WHERE user_id = ?";
        let params = [user_id];

        if (query && query.trim() !== "") {
            sql += " AND name LIKE ?";
            params.push(`%${query.trim()}%`);
        }

        if (type && type.trim() !== "") {
            type = type.toLowerCase();

            if (type === "image") {
                sql += " AND file_type LIKE 'image/%'";
            }
            else if (type === "video") {
                sql += " AND file_type LIKE 'video/%'";
            }
            else if (type === "pdf") {
                sql += " AND file_type LIKE '%pdf%'";
            }
            else {
                sql += " AND file_type LIKE ?";
                params.push(`%${type}%`);
            }
        }

        if (folder_id !== undefined && folder_id !== "") {
            if (folder_id === "root") {
                sql += " AND folder_id IS NULL";
            } else {
                sql += " AND folder_id = ?";
                params.push(folder_id);
            }
        }

        sql += " ORDER BY uploaded_at DESC";

        const [rows] = await pool.query(sql, params);

        return res.json({
            success: true,
            count: rows.length,
            files: rows
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Search failed" });
    }
}

async function getStorage(req,res) {
    const user_id = req.user.user_id;
    try{
        const [rows] = await pool.query(
            "SELECT storage_allocated, storage_used FROM users WHERE user_id = ? ",
            [user_id]
        );
        if(!rows.length) return res.status(404).json({error: "User not found"})
        const {storage_allocated, storage_used} = rows[0];
        return res.json({storage_allocated, storage_used});
    }catch(err){
        console.error(err);
        return res.status(500).json({error: "Server error"});
    }
}

async function recentFiles(req,res){
    const user_id = req.user.user_id;
    try{
        const [rows] = await pool.query(
            "SELECT * FROM files WHERE user_id = ? ORDER BY uploaded_at DESC LIMIT 10",
            [user_id]
        );
        res.json({files: rows});
    }catch(err){
        console.error(err);
        return res.status(500).json({error:"Server error"})
    }
}

async function createShareLink(req, res) {
    const user_id = req.user.user_id;
    const { file_id, is_public, expires_at } = req.body;

    if (!file_id) {
        return res.status(400).json({ error: "file_id is required" });
    }

    try {
        const [fileRows] = await pool.query(
            "SELECT file_id, name FROM files WHERE file_id = ? AND user_id = ?",
            [file_id, user_id]
        );

        if (!fileRows.length) {
            return res.status(404).json({ error: "File not found" });
        }

        const crypto = require("crypto");
        const shareToken = crypto.randomBytes(32).toString("hex");

        const [result] = await pool.query(
            `INSERT INTO shared_links (file_id, user_id, share_token, is_public, expires_at, created_at)
             VALUES (?, ?, ?, ?, ?, NOW())`,
            [file_id, user_id, shareToken, is_public ? 1 : 0, expires_at || null]
        );

        const shareLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/shared/${shareToken}`;

        return res.json({
            success: true,
            share_link: shareLink,
            share_token: shareToken,
            is_public: is_public ? true : false,
            expires_at: expires_at || null,
            link_id: result.insertId
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to create share link" });
    }
}

async function getShareLinks(req, res) {
    const user_id = req.user.user_id;
    const { file_id } = req.params;

    try {
        const [fileRows] = await pool.query(
            "SELECT file_id FROM files WHERE file_id = ? AND user_id = ?",
            [file_id, user_id]
        );

        if (!fileRows.length) {
            return res.status(404).json({ error: "File not found" });
        }

        const [links] = await pool.query(
            `SELECT link_id, share_token, is_public, expires_at, created_at,
                    CASE 
                        WHEN expires_at IS NOT NULL AND expires_at < NOW() THEN 1
                        ELSE 0
                    END as is_expired
             FROM shared_links 
             WHERE file_id = ? AND user_id = ?
             ORDER BY created_at DESC`,
            [file_id, user_id]
        );

        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const linksWithUrls = links.map(link => ({
            ...link,
            share_link: `${frontendUrl}/shared/${link.share_token}`,
            is_expired: link.is_expired === 1
        }));

        return res.json({
            success: true,
            links: linksWithUrls
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to get share links" });
    }
}

async function revokeShareLink(req, res) {
    const user_id = req.user.user_id;
    const { link_id } = req.params;

    try {
        const [linkRows] = await pool.query(
            "SELECT link_id FROM shared_links WHERE link_id = ? AND user_id = ?",
            [link_id, user_id]
        );

        if (!linkRows.length) {
            return res.status(404).json({ error: "Share link not found" });
        }

        await pool.query(
            "DELETE FROM shared_links WHERE link_id = ? AND user_id = ?",
            [link_id, user_id]
        );

        return res.json({
            success: true,
            message: "Share link revoked successfully"
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to revoke share link" });
    }
}

async function getSharedFile(req, res) {
    const { share_token } = req.params;

    try {
        const [links] = await pool.query(
            `SELECT sl.*, f.file_id, f.name, f.file_type, f.source_link, f.size, f.uploaded_at
             FROM shared_links sl
             JOIN files f ON sl.file_id = f.file_id
             WHERE sl.share_token = ?`,
            [share_token]
        );

        if (!links.length) {
            return res.status(404).json({ error: "Share link not found" });
        }

        const link = links[0];

        if (link.expires_at && new Date(link.expires_at) < new Date()) {
            return res.status(410).json({ error: "Share link has expired" });
        }

        if (link.is_public === 0) {
            if (!req.user) {
                return res.status(401).json({ 
                    error: "Authentication required",
                    requires_auth: true,
                    message: "This is a private link. Please log in to access."
                });
            }

        }

        return res.json({
            success: true,
            file: {
                file_id: link.file_id,
                name: link.name,
                file_type: link.file_type,
                source_link: link.source_link,
                size: link.size,
                uploaded_at: link.uploaded_at,
                is_public: link.is_public === 1
            }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Failed to get shared file" });
    }
}


module.exports = { uploadFile, listFiles, deleteFile, moveFile, renameFile, searchFiles, getStorage, recentFiles, createShareLink, getShareLinks, revokeShareLink, getSharedFile };
