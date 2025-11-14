import React, { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import './RichTextEditor.css';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  disabled?: boolean;
}

/**
 * Simple Text Editor using Quill.js
 * No formatting toolbar - only plain text with tab support for essay structure
 * Supports: Tab for indentation (Mở bài, Thân bài, Kết bài)
 */
export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Viết bài tại đây...',
  minHeight = '300px',
  disabled = false,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);

  useEffect(() => {
    if (!editorRef.current || quillRef.current) return;

    // Initialize Quill WITHOUT toolbar - plain text editor
    const quill = new Quill(editorRef.current, {
      theme: 'snow',
      modules: {
        toolbar: false,  // No toolbar at all
      },
      placeholder: placeholder,
      readOnly: disabled,
    });

    quillRef.current = quill;

    // Set initial content
    if (value) {
      quill.root.innerHTML = value;
    }

    // Handle text changes
    quill.on('text-change', () => {
      const html = quill.root.innerHTML;
      // Quill returns '<p><br></p>' for empty content, normalize to empty string
      const normalizedHtml = html === '<p><br></p>' ? '' : html;
      onChange(normalizedHtml);
    });

    // Handle Tab key for indentation (for essay structure)
    quill.root.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const selection = quill.getSelection();
        if (selection) {
          // Insert tab character or spaces for indentation
          quill.insertText(selection.index, '\t', 'user');
          quill.setSelection(selection.index + 1);
        }
      }
    });

    return () => {
      if (quillRef.current) {
        quillRef.current = null;
      }
    };
  }, []);

  // Update content when value prop changes externally
  useEffect(() => {
    if (quillRef.current && value !== quillRef.current.root.innerHTML) {
      quillRef.current.root.innerHTML = value || '';
    }
  }, [value]);

  // Update readOnly state
  useEffect(() => {
    if (quillRef.current) {
      quillRef.current.enable(!disabled);
    }
  }, [disabled]);

  // Calculate word count (excluding HTML tags)
  const getWordCount = (html: string): number => {
    if (!html || html === '<p><br></p>') return 0;
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    // Count words (split by whitespace and filter empty strings)
    const words = textContent.trim().split(/\s+/).filter(word => word.length > 0);
    return words.length;
  };

  // Calculate character count (excluding HTML tags)
  const getCharacterCount = (html: string): number => {
    if (!html || html === '<p><br></p>') return 0;
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent?.length || 0;
  };

  const wordCount = getWordCount(value);

  return (
    <div className="rich-text-editor-wrapper">
      <div 
        ref={editorRef}
        className="rich-text-editor-container"
        style={{ minHeight }}
      />
      <div className="rich-text-editor-footer">
        <div className="text-xs text-gray-500">
          <span>{wordCount} từ</span>
        </div>
      </div>
    </div>
  );
};
