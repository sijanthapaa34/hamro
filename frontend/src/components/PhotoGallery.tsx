import { useRef, useState } from "react";

const API_BASE = "http://localhost:5033";

interface Props {
  photos: string[];
  onUpload: (files: FileList) => Promise<void>;
  onDelete: (path: string) => Promise<void>;
  readOnly?: boolean;
}

export default function PhotoGallery({ photos, onUpload, onDelete, readOnly }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    await onUpload(e.target.files);
    setUploading(false);
    e.target.value = "";
  };

  return (
    <div className="photo-gallery">
      <div className="photo-grid">
        {photos.map((p) => (
          <div key={p} className="photo-thumb">
            <img
              src={`${API_BASE}${p}`}
              alt="photo"
              onClick={() => setLightbox(p)}
            />
            {!readOnly && (
              <button
                className="photo-delete"
                onClick={() => onDelete(p)}
                title="Remove photo"
              >
                x
              </button>
            )}
          </div>
        ))}

        {!readOnly && (
          <button
            className="photo-add"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "+ Add Photos"}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        style={{ display: "none" }}
        onChange={handleFiles}
      />

      {/* Lightbox */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={`${API_BASE}${lightbox}`} alt="full" />
          <button className="lightbox-close" onClick={() => setLightbox(null)}>x</button>
        </div>
      )}
    </div>
  );
}
