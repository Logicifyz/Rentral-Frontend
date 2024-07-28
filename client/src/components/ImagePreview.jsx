import React from 'react';

function ImagePreview({ file }) {
  const [preview, setPreview] = React.useState(null);

  React.useEffect(() => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  }, [file]);

  if (!preview) return null;

  return (
    <div className="mt-4">
      <img src={preview} alt="Preview" className="max-w-xs h-auto rounded-md" />
    </div>
  );
}

export default ImagePreview;