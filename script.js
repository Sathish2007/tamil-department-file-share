const API_URL = "https://tamil-department-file-share.onrender.com";

let selectedFiles = [];

const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const fileList = document.getElementById("fileList");
const searchInput = document.getElementById("searchInput");


// ===============================
// FILE SELECT
// ===============================

if (fileInput) {
    fileInput.addEventListener("change", function () {
        selectedFiles = Array.from(this.files);

        if (selectedFiles.length > 0) {
            showMessage(
                selectedFiles.length + " file(s) selected"
            );
        }
    });
}


// ===============================
// DRAG & DROP
// ===============================

if (dropZone) {

    dropZone.addEventListener("dragover", function (e) {
        e.preventDefault();
        dropZone.classList.add("dragging");
    });

    dropZone.addEventListener("dragleave", function () {
        dropZone.classList.remove("dragging");
    });

    dropZone.addEventListener("drop", function (e) {

        e.preventDefault();

        dropZone.classList.remove("dragging");

        selectedFiles =
            Array.from(e.dataTransfer.files);

        showMessage(
            selectedFiles.length +
            " file(s) selected"
        );
    });
}


// ===============================
// UPLOAD
// ===============================

async function uploadFiles() {

    if (selectedFiles.length === 0) {

        showMessage(
            "Please select a file first"
        );

        return;
    }

    for (const file of selectedFiles) {

        const formData = new FormData();

        formData.append("file", file);

        try {

            showMessage(
                "Uploading " + file.name + "..."
            );

            const response = await fetch(
                API_URL + "/api/upload",
                {
                    method: "POST",
                    body: formData
                }
            );

            const result =
                await response.json();

            if (!response.ok) {

                throw new Error(
                    result.error ||
                    "Upload failed"
                );
            }

            console.log(
                "Uploaded:",
                result
            );

        } catch (error) {

            console.error(error);

            showMessage(
                "Upload failed: " +
                file.name
            );

            return;
        }
    }

    selectedFiles = [];

    if (fileInput) {
        fileInput.value = "";
    }

    showMessage(
        "All files uploaded successfully 🎉"
    );

    loadFiles();
}


// ===============================
// UPLOAD BUTTON
// ===============================

function createUploadButton() {

    if (!dropZone) return;

    const button =
        document.createElement("button");

    button.type = "button";

    button.innerHTML =
        "☁️ Upload Selected Files";

    button.className =
        "cloud-upload-button";

    button.style.cssText = `
        margin-top:20px;
        padding:14px 25px;
        border:0;
        border-radius:12px;
        background:linear-gradient(
            135deg,
            #6c5ce7,
            #8e44ad
        );
        color:white;
        font-size:15px;
        font-weight:700;
        cursor:pointer;
        box-shadow:0 8px 20px rgba(108,92,231,.25);
    `;

    button.addEventListener(
        "click",
        uploadFiles
    );

    dropZone.appendChild(button);
}


// ===============================
// LOAD FILES
// ===============================

async function loadFiles() {

    try {

        const response =
            await fetch(
                API_URL + "/api/files"
            );

        if (!response.ok) {

            throw new Error(
                "Unable to load files"
            );
        }

        const files =
            await response.json();

        displayFiles(files);

    } catch (error) {

        console.error(error);

        if (fileList) {

            fileList.innerHTML = `
                <div style="
                    text-align:center;
                    padding:40px;
                    color:#888;
                ">
                    Unable to connect to server.
                </div>
            `;
        }
    }
}


// ===============================
// DISPLAY FILES
// ===============================

function displayFiles(files) {

    if (!fileList) return;

    fileList.innerHTML = "";

    if (!files.length) {

        fileList.innerHTML = `
            <div style="
                grid-column:1/-1;
                text-align:center;
                padding:50px;
                color:#888;
            ">
                📂 No files uploaded yet
            </div>
        `;

        return;
    }

    files.forEach(function (file) {

        const card =
            document.createElement("div");

        card.className = "file-card";

        const extension =
            getExtension(file.name);

        const icon =
            getFileIcon(extension);

        card.innerHTML = `

            <div class="file-icon">
                ${icon}
            </div>

            <div class="file-info">

                <h3>
                    ${escapeHTML(file.name)}
                </h3>

                <p>
                    ${formatSize(file.size)}
                    •
                    ${formatDate(file.uploadedAt)}
                </p>

            </div>

            <div class="file-actions">

                <button
                    class="download-btn"
                    title="Download"
                >
                    ⬇
                </button>

            </div>
        `;

        const downloadButton =
            card.querySelector(
                ".download-btn"
            );

        downloadButton.addEventListener(
            "click",
            function () {

                downloadFile(
                    file.publicId
                );

            }
        );

        fileList.appendChild(card);

    });
}


// ===============================
// DOWNLOAD
// ===============================

function downloadFile(publicId) {

    const url =
        API_URL +
        "/api/download?public_id=" +
        encodeURIComponent(publicId);

    window.open(
        url,
        "_blank"
    );

}


// ===============================
// SEARCH
// ===============================

if (searchInput) {

    searchInput.addEventListener(
        "input",
        function () {

            const search =
                this.value.toLowerCase();

            const cards =
                document.querySelectorAll(
                    ".file-card"
                );

            cards.forEach(function (card) {

                const text =
                    card.innerText
                        .toLowerCase();

                card.style.display =
                    text.includes(search)
                        ? ""
                        : "none";

            });

        }
    );
}


// ===============================
// FILE ICON
// ===============================

function getExtension(filename) {

    const parts =
        filename.split(".");

    if (parts.length < 2) {
        return "";
    }

    return parts
        .pop()
        .toLowerCase();
}


function getFileIcon(extension) {

    if (extension === "pdf") {
        return "📕";
    }

    if (
        extension === "doc" ||
        extension === "docx"
    ) {
        return "📝";
    }

    if (
        extension === "ppt" ||
        extension === "pptx"
    ) {
        return "📊";
    }

    if (
        extension === "jpg" ||
        extension === "jpeg" ||
        extension === "png" ||
        extension === "gif"
    ) {
        return "🖼️";
    }

    if (
        extension === "zip" ||
        extension === "rar"
    ) {
        return "📦";
    }

    if (
        extension === "xls" ||
        extension === "xlsx"
    ) {
        return "📗";
    }

    return "📄";
}


// ===============================
// FILE SIZE
// ===============================

function formatSize(bytes) {

    if (!bytes) {
        return "0 KB";
    }

    const units = [
        "Bytes",
        "KB",
        "MB",
        "GB"
    ];

    const index =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );

    return (
        (
            bytes /
            Math.pow(1024, index)
        ).toFixed(2) +
        " " +
        units[index]
    );
}


// ===============================
// DATE
// ===============================

function formatDate(date) {

    if (!date) return "";

    return new Date(date)
        .toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
}


// ===============================
// MESSAGE
// ===============================

function showMessage(message) {

    console.log(message);

    const toast =
        document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(function () {

        toast.classList.remove("show");

    }, 3000);
}


// ===============================
// SECURITY
// ===============================

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// ===============================
// START
// ===============================

createUploadButton();

loadFiles();