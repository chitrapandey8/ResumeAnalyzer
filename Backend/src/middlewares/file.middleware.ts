import multer from "multer";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 3 * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
        const isPdf =
            file.mimetype === "application/pdf" ||
            file.originalname.toLowerCase().endsWith(".pdf");
        if (!isPdf) {
            cb(new Error("Only PDF files are supported."));
            return;
        }
        cb(null, true);
    },
});

export default upload;
