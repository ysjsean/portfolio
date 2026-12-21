"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import { FiChevronUp, FiChevronDown, FiMoreVertical } from "react-icons/fi";
import StarterKit from "@tiptap/starter-kit";
import { useRef, type ReactNode } from "react";
import { move } from "@/lib/content";
export function Field({
  label,
  value,
  change,
  multi = false,
}: {
  label: string;
  value?: string | null;
  change: (s: string) => void;
  multi?: boolean;
}) {
  const Control = multi ? "textarea" : "input";
  return (
    <label>
      {label}
      <Control value={value ?? ""} onChange={(e) => change(e.target.value)} />
    </label>
  );
}
export function RichEditor({
  value,
  change,
}: {
  value?: string;
  change: (html: string) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": "Details",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    extensions: [StarterKit.configure({ link: false })],
    content: value || "",
    onUpdate: ({ editor }) => change(editor.isEmpty ? "" : editor.getHTML()),
  });
  if (!editor) return null;
  return (
    <div className="edRich">
      <b>Details</b>
      <div className="row">
        {Object.entries({
          Bold: () => editor.chain().focus().toggleBold().run(),
          Italic: () => editor.chain().focus().toggleItalic().run(),
          List: () => editor.chain().focus().toggleBulletList().run(),
          Undo: () => editor.chain().focus().undo().run(),
        }).map(([label, action]) => (
          <button key={label} onClick={action}>
            {label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
export function Sortable<T>({
  items,
  change,
  render,
}: {
  items: T[];
  change: (v: T[]) => void;
  render: (v: T, i: number) => ReactNode;
}) {
  const source = useRef(-1);
  return (
    <div>
      {items.map((item, i) => (
        <div
          key={i}
          className="sortable"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            change(move(items, source.current, i));
            source.current = -1;
          }}
        >
          {render(item, i)}
          <div className="edSort">
            <span
              title="Drag to reorder"
              draggable
              onDragStart={(e) => {
                source.current = i;
                e.dataTransfer.setData("text/plain", String(i));
              }}
              onDragEnd={() => (source.current = -1)}
            >
              <FiMoreVertical />
            </span>
            <button
              aria-label="Move up"
              disabled={!i}
              onClick={() => change(move(items, i, i - 1))}
            >
              <FiChevronUp />
            </button>
            <button
              aria-label="Move down"
              disabled={i === items.length - 1}
              onClick={() => change(move(items, i, i + 1))}
            >
              <FiChevronDown />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
