import { useRef, useState } from "react";
import { uploadPaper } from "../../services/api";

function UploadPaper({ onUploadSuccess }) {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setMessage("");
    setError("");

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.type !== "application/pdf") {
      setSelectedFile(null);
      setError("Please select a PDF file.");
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a PDF file first.");
      return;
    }

    try {
      setUploading(true);
      setMessage("");
      setError("");

      const data = await uploadPaper(selectedFile);

      setMessage(
        `${data.filename} uploaded successfully. ${data.pages} pages and ${data.chunks} chunks created.`
      );

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (onUploadSuccess) {
        onUploadSuccess(data);
      }
    } catch (err) {
      console.error(err);

      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Unable to upload the paper. Please try again.");
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-md">

      {/* Bright Header */}
      <div className="bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-5">

        <div className="flex items-center gap-4">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-md">
            📚
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">
              Upload Research Paper
            </h2>

            <p className="mt-1 text-sm text-blue-100">
              Add a PDF to your research library
            </p>
          </div>

        </div>

      </div>

      {/* Content */}
      <div className="p-6">

        {/* Upload Area */}
        <label
          htmlFor="paper-upload"
          className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50 px-6 py-10 text-center transition-all duration-200 hover:border-blue-500 hover:bg-blue-100"
        >

          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-3xl text-white shadow-lg transition-transform duration-200 group-hover:scale-105">
            ↑
          </div>

          <p className="text-base font-bold text-blue-900">
            Choose your research paper
          </p>

          <p className="mt-2 text-sm text-blue-600">
            Click here to browse your computer
          </p>

          <div className="mt-4 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
            PDF files only
          </div>

          <input
            ref={fileInputRef}
            id="paper-upload"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

        </label>

        {/* Selected File */}
        {selectedFile && (
          <div className="mt-5 flex items-center justify-between rounded-xl border border-violet-200 bg-violet-50 px-4 py-4">

            <div className="flex min-w-0 items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-lg text-white">
                📄
              </div>

              <div className="min-w-0">

                <p className="truncate text-sm font-bold text-violet-900">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-violet-600">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);

                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              className="ml-4 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
            >
              Remove
            </button>

          </div>
        )}

        {/* Success */}
        {message && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-4">

            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-500 text-sm text-white">
              ✓
            </div>

            <p className="text-sm font-medium leading-6 text-green-800">
              {message}
            </p>

          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4">

            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-500 text-sm text-white">
              !
            </div>

            <p className="text-sm font-medium leading-6 text-red-800">
              {error}
            </p>

          </div>
        )}

        {/* Upload Button */}
        <button
          type="button"
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:from-blue-700 hover:to-violet-700 hover:shadow-lg disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none"
        >
          {uploading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Uploading...
            </>
          ) : (
            <>
              ↑
              Upload Research Paper
            </>
          )}
        </button>

      </div>

    </div>
  );
}

export default UploadPaper;