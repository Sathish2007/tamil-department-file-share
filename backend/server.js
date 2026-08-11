require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;

const app = express();
const PORT = process.env.PORT || 3000;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

app.use(cors());
app.use(express.json());

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024
    }
});


/* =========================
   HOME
========================= */

app.get("/", (req, res) => {
    res.json({
        status: "online",
        message: "Tamil Department File Share is running 🚀"
    });
});


/* =========================
   UPLOAD
========================= */

app.post("/api/upload", upload.single("file"), async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                error: "No file selected"
            });
        }

        const originalName = req.file.originalname;

        const safeName = originalName
            .replace(/\.[^/.]+$/, "")
            .replace(/[^a-zA-Z0-9_-]/g, "_");

        const extension = originalName.includes(".")
            ? originalName.substring(originalName.lastIndexOf("."))
            : "";

        const publicId =
            "tamil_department_files/" +
            Date.now() +
            "_" +
            safeName;

        const result = await new Promise((resolve, reject) => {

            const stream = cloudinary.uploader.upload_stream(
                {
                    public_id: publicId,
                    resource_type: "raw",
                    use_filename: false,
                    unique_filename: false
                },
                (error, result) => {

                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }

                }
            );

            stream.end(req.file.buffer);

        });

        res.json({

            success: true,

            message: "File uploaded successfully",

            file: {

                name: originalName,

                size: req.file.size,

                publicId: result.public_id,

                url: result.secure_url,

                extension: extension,

                uploadedAt: new Date().toISOString()

            }

        });

    } catch (error) {

        console.error("UPLOAD ERROR:", error);

        res.status(500).json({

            success: false,

            error: "Cloudinary upload failed"

        });

    }

});


/* =========================
   GET FILES
========================= */

app.get("/api/files", async (req, res) => {

    try {

        const result = await cloudinary.api.resources({
            type: "upload",
            resource_type: "raw",
            prefix: "tamil_department_files/",
            max_results: 100
        });

        const files = result.resources.map(file => {

            const fullName =
                file.public_id.split("/").pop();

            return {

                name: fullName,

                publicId: file.public_id,

                size: file.bytes,

                uploadedAt: file.created_at,

                url: file.secure_url

            };

        });

        res.json(files);

    } catch (error) {

        console.error("LIST ERROR:", error);

        res.status(500).json({

            error: "Unable to load files"

        });

    }

});


/* =========================
   DOWNLOAD
========================= */

app.get("/api/download", async (req, res) => {

    try {

        const publicId = req.query.public_id;

        if (!publicId) {

            return res.status(400).json({

                error: "Missing file ID"

            });

        }

        const result = await cloudinary.api.resource(
            publicId,
            {
                resource_type: "raw"
            }
        );

        res.redirect(result.secure_url);

    } catch (error) {

        console.error("DOWNLOAD ERROR:", error);

        res.status(404).json({

            error: "File not found"

        });

    }

});


/* =========================
   DELETE
========================= */

app.delete("/api/files", async (req, res) => {

    try {

        const publicId = req.query.public_id;

        if (!publicId) {

            return res.status(400).json({

                error: "Missing file ID"

            });

        }

        await cloudinary.uploader.destroy(
            publicId,
            {
                resource_type: "raw"
            }
        );

        res.json({

            success: true,

            message: "File deleted successfully"

        });

    } catch (error) {

        console.error("DELETE ERROR:", error);

        res.status(500).json({

            error: "Unable to delete file"

        });

    }

});


/* =========================
   SERVER
========================= */

app.listen(PORT, () => {

    console.log("");
    console.log("======================================");
    console.log("   TAMIL DEPARTMENT FILE SHARE");
    console.log("======================================");
    console.log("");
    console.log(
        `Server running at: http://localhost:${PORT}`
    );
    console.log("");

});