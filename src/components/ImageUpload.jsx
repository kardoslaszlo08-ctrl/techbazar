import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { MdDeleteForever } from "react-icons/md";

export const ImageUpload = ({ images, setImages, max = 5 }) => {
    const [previews, setPreviews] = useState([]);

    // Előnézeti képek létrehozása
    useEffect(() => {
        const imagePreviews = images.map(file => ({ file, url: URL.createObjectURL(file) }));
        setPreviews(imagePreviews);
        // Ideiglenes URL-ek felszabadítása
        return () => {
            imagePreviews.forEach(image => URL.revokeObjectURL(image.url));
        };
    }, [images]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
        maxSize: 1024 * 1024, // max 1MB
        maxFiles: max - images.length,
        onDrop: acceptedFiles => setImages([...images, ...acceptedFiles].slice(0, max)),
        disabled: images.length >= max
    });

    const removeImage = (index) => setImages(images.filter((file, i) => i !== index));

    return (
        <div className="space-y-4">
            <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                    ${isDragActive ? "border-primary bg-primary/10" : "border-base-300"}
                    ${images.length >= max ? "opacity-50 cursor-not-allowed" : ""}`}
            >
                <input {...getInputProps()} />
                <p className="text-lg">
                    {isDragActive
                        ? "Engedd el a képeket!"
                        : "Húzd ide a képeket, vagy kattints a kiválasztáshoz!"}
                </p>
                <p className="text-sm text-base-content/60 mt-2">JPG, PNG, WEBP - képenként 1 MB</p>
            </div>

            {previews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    {previews.map((image, index) => (
                        <div key={image.url} className="relative">
                            <img
                                src={image.url}
                                alt={`Termékkép ${index + 1}`}
                                className="w-full h-28 object-cover rounded-lg"
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="btn btn-circle btn-xs btn-error absolute top-1 right-1"
                            >
                                <MdDeleteForever />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <p className="text-sm text-base-content/60">Új képek: {images.length}/{max}</p>
        </div>
    );
};