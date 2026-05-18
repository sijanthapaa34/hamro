import { useRef, useState } from "react";

const API_BASE = "http://localhost:5033";

interface Props {
  src?: string;
  name: string;
  onUpload: (file: File) => Promise<void>;
  size?: number;
}

export default function ProfilePhoto({ src, name, onUpload, size = 80 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    await onUpload(file);
    setUploading(false);
    e.target.value = "";
  };

  return (
    <div className="profile-photo-wrap" style={{ width: size, height: size }}>
      {src ? (
        <img
          src={`${API_BASE}${src}`}
          alt={name}
          className="profile-photo-img"
          style={{ width: size, height: size }}
        />
      ) : (
        <div
          className="profile-photo-placeholder"
          style={{ width: size, height: size, fontSize: size * 0.35 }}
        >
          {initials}
        </div>
      )}

      <button
        className="profile-photo-btn"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        title="Change photo"
      >
        {uploading ? "..." : "Edit"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: "none" }}
        onChange={handleFile}
      />
    </div>
  );
}
