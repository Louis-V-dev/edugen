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

    // Override toolbar handlers to ensure selection exists before formatting
    const toolbar = quill.getModule('toolbar');
    if (toolbar && toolbar.handlers) {
      // Helper function to ensure selection exists
      const ensureSelection = () => {
        if (!quillRef.current) return;
        const selection = quillRef.current.getSelection(true);
        if (!selection) {
          const length = quillRef.current.getLength();
          if (length > 1) {
            // Select all text
            quillRef.current.setSelection(0, length - 1);
          } else if (length > 0) {
            // Set cursor to end
            quillRef.current.setSelection(length - 1, 0);
          } else {
            // Empty editor - set selection at start
            quillRef.current.focus();
            quillRef.current.setSelection(0, 0);
          }
        } else {
          // Ensure editor has focus
          quillRef.current.focus();
        }
      };

      // Wrap all handlers to ensure selection exists before they run
      const originalHandlers: { [key: string]: any } = {};
      
      // List of all handlers that might need selection
      const handlersToWrap = ['list', 'bold', 'italic', 'underline', 'strike', 'header', 'align', 'color', 'background', 'link', 'image', 'blockquote', 'code-block', 'clean'];
      
      handlersToWrap.forEach((handlerName) => {
        if (toolbar.handlers[handlerName]) {
          originalHandlers[handlerName] = toolbar.handlers[handlerName];
          toolbar.handlers[handlerName] = function(this: any, value: any) {
            // Ensure selection exists BEFORE calling original handler
            // Use setTimeout to ensure selection is set before handler executes
            const originalHandler = originalHandlers[handlerName];
            if (!originalHandler) return;
            
            // First ensure selection exists
            ensureSelection();
            
            // Use setTimeout to ensure selection is properly set before handler runs
            setTimeout(() => {
              if (!quillRef.current) return;
              // Double-check selection exists
              const selection = quillRef.current.getSelection(true);
              if (!selection) {
                ensureSelection();
              }
              // Now call original handler
              originalHandler.call(this, value);
            }, 0);
          };
        }
      });

      // Also intercept toolbar clicks at the container level as a fallback
      // This runs BEFORE Quill's handlers, ensuring selection exists
      if (toolbar.container) {
        const handleToolbarClick = (e: MouseEvent) => {
          // Ensure selection exists BEFORE Quill processes the click
          // This is critical - must happen before getFormat is called
          if (!quillRef.current) return;
          
          const selection = quillRef.current.getSelection(true);
          if (!selection) {
            const length = quillRef.current.getLength();
            if (length > 1) {
              quillRef.current.setSelection(0, length - 1);
            } else if (length > 0) {
              quillRef.current.setSelection(length - 1, 0);
            } else {
              quillRef.current.focus();
              quillRef.current.setSelection(0, 0);
            }
          } else {
            quillRef.current.focus();
          }
        };
        // Use capture phase to run BEFORE Quill's handlers
        toolbar.container.addEventListener('mousedown', handleToolbarClick, true);
        (toolbar.container as any)._quillEditorClickHandler = handleToolbarClick;
      }
    }

    // Ensure editor gets focus when clicking on it
    const editorElement = quill.root;
    const handleEditorClick = () => {
      if (!quillRef.current) return;
      const selection = quillRef.current.getSelection();
      if (!selection) {
        const length = quillRef.current.getLength();
        quillRef.current.setSelection(length - 1, 0);
      }
    };
    editorElement.addEventListener('click', handleEditorClick);

    return () => {
      if (quillRef.current) {
        const editorElement = quillRef.current.root;
        editorElement.removeEventListener('click', handleEditorClick);
        
        // Cleanup toolbar click handler
        const toolbar = quillRef.current.getModule('toolbar');
        if (toolbar && toolbar.container) {
          const handler = (toolbar.container as any)._quillEditorClickHandler;
          if (handler) {
            toolbar.container.removeEventListener('mousedown', handler, true);
          }
        }
        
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

