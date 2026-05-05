'use client';

import { type Editor } from '@tiptap/react';

interface WikiToolbarProps {
  editor: Editor | null;
}

interface ToolbarAction {
  label: string;
  title: string;
  labelClass?: string;
  isActive: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
  disabled?: (editor: Editor) => boolean;
}

type ToolbarItem = ToolbarAction | { type: 'separator' };

const TOOLBAR: ToolbarItem[] = [
  // Text formatting
  {
    label: 'B',
    title: 'Bold (⌘B)',
    labelClass: 'font-bold',
    isActive: (e) => e.isActive('bold'),
    run: (e) => e.chain().focus().toggleBold().run(),
    disabled: (e) => !e.can().chain().focus().toggleBold().run(),
  },
  {
    label: 'I',
    title: 'Italic (⌘I)',
    labelClass: 'italic',
    isActive: (e) => e.isActive('italic'),
    run: (e) => e.chain().focus().toggleItalic().run(),
    disabled: (e) => !e.can().chain().focus().toggleItalic().run(),
  },
  { type: 'separator' },
  // Headings
  {
    label: 'H1',
    title: 'Heading 1',
    labelClass: 'text-[11px] font-bold tracking-tight',
    isActive: (e) => e.isActive('heading', { level: 1 }),
    run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    label: 'H2',
    title: 'Heading 2',
    labelClass: 'text-[11px] font-bold tracking-tight',
    isActive: (e) => e.isActive('heading', { level: 2 }),
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  { type: 'separator' },
  // Lists + block
  {
    label: '•',
    title: 'Bullet list',
    labelClass: 'text-base leading-none',
    isActive: (e) => e.isActive('bulletList'),
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    label: '1.',
    title: 'Ordered list',
    labelClass: 'text-[11px] font-medium',
    isActive: (e) => e.isActive('orderedList'),
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    label: '❝',
    title: 'Blockquote',
    labelClass: 'text-sm',
    isActive: (e) => e.isActive('blockquote'),
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  { type: 'separator' },
  // Code
  {
    label: '</>',
    title: 'Code block',
    labelClass: 'font-mono text-[10px] tracking-tight',
    isActive: (e) => e.isActive('codeBlock'),
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  {
    label: '`·`',
    title: 'Inline code',
    labelClass: 'font-mono text-[10px]',
    isActive: (e) => e.isActive('code'),
    run: (e) => e.chain().focus().toggleCode().run(),
    disabled: (e) => !e.can().chain().focus().toggleCode().run(),
  },
];

export default function WikiToolbar({ editor }: WikiToolbarProps) {
  if (!editor) return null;

  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-gray-200 bg-white p-1 flex-wrap">
      {TOOLBAR.map((item, i) => {
        if ('type' in item) {
          return (
            <div
              key={`sep-${i}`}
              className="mx-1 h-5 w-px bg-gray-200"
              aria-hidden="true"
            />
          );
        }

        const active = item.isActive(editor);
        const isDisabled = item.disabled ? item.disabled(editor) : false;

        return (
          <button
            key={item.title}
            type="button"
            title={item.title}
            disabled={isDisabled}
            onMouseDown={(e) => {
              // Prevent editor losing focus when clicking toolbar
              e.preventDefault();
              item.run(editor);
            }}
            className={[
              'flex h-7 min-w-[28px] items-center justify-center rounded px-1.5 text-sm transition-colors',
              active
                ? 'bg-teal-100 text-teal-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
              isDisabled ? 'pointer-events-none opacity-30' : '',
              item.labelClass ?? '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
