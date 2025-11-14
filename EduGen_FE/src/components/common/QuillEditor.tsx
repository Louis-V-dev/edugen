import React, { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import './QuillEditor.css';

interface QuillEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
  disabled?: boolean;
}

export const QuillEditor: React.FC<QuillEditorProps> = ({
  value,
  onChange,
  placeholder = 'Nhập nội dung...',
  height = 300,
  disabled = false,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Don't initialize if already initialized
    if (quillRef.current || !editorRef.current) return;

    // Ensure container is empty before initializing
    editorRef.current.innerHTML = '';

    // Initialize Quill with full toolbar - only once
    const quill = new Quill(editorRef.current, {
      theme: 'snow',
      placeholder: placeholder,
      readOnly: disabled,
      modules: {
        toolbar: [
          [{ 'header': [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ 'color': [] }, { 'background': [] }],
          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
          [{ 'align': [] }],
          ['link', 'image'],
          ['blockquote', 'code-block'],
          ['clean']
        ],
      },
    });

    quillRef.current = quill;

    // Set initial content
    if (value) {
      quill.root.innerHTML = value;
    }

    // Handle text changes
    const handleTextChange = () => {
      if (!quillRef.current) return;
      const html = quillRef.current.root.innerHTML;
      // Quill returns '<p><br></p>' for empty content, normalize to empty string
      const normalizedHtml = html === '<p><br></p>' ? '' : html;
      onChange(normalizedHtml);
    };

    quill.on('text-change', handleTextChange);

    return () => {
      if (quillRef.current) {
        quillRef.current.off('text-change');
        quillRef.current = null;
      }
    };
  }, []); // Only run once on mount

  // Update content when value prop changes externally
  useEffect(() => {
    if (quillRef.current && value !== quillRef.current.root.innerHTML) {
      const currentHtml = quillRef.current.root.innerHTML;
      const normalizedCurrent = currentHtml === '<p><br></p>' ? '' : currentHtml;
      if (normalizedCurrent !== value) {
        quillRef.current.root.innerHTML = value || '';
      }
    }
  }, [value]);

  // Update readOnly state
  useEffect(() => {
    if (quillRef.current) {
      quillRef.current.enable(!disabled);
    }
  }, [disabled]);

  return (
    <div ref={containerRef} className="quill-editor-wrapper">
      <div 
        ref={editorRef}
        style={{ height: `${height}px` }}
        className="border border-gray-300 rounded-md"
      />
    </div>
  );
};

