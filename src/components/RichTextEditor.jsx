import { useMemo, useState, useRef, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Mention from "@tiptap/extension-mention";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";
import TurndownService from "turndown";
import { suggestion } from "./suggestion";
import "./RichTextEditor.css";

// Greek letters and math symbols
const SYMBOL_CATEGORIES = [
  {
    name: "Greek Lowercase",
    symbols: [
      { char: "α", name: "alpha" },
      { char: "β", name: "beta" },
      { char: "γ", name: "gamma" },
      { char: "δ", name: "delta" },
      { char: "ε", name: "epsilon" },
      { char: "ζ", name: "zeta" },
      { char: "η", name: "eta" },
      { char: "θ", name: "theta" },
      { char: "ι", name: "iota" },
      { char: "κ", name: "kappa" },
      { char: "λ", name: "lambda" },
      { char: "μ", name: "mu" },
      { char: "ν", name: "nu" },
      { char: "ξ", name: "xi" },
      { char: "π", name: "pi" },
      { char: "ρ", name: "rho" },
      { char: "σ", name: "sigma" },
      { char: "τ", name: "tau" },
      { char: "υ", name: "upsilon" },
      { char: "φ", name: "phi" },
      { char: "χ", name: "chi" },
      { char: "ψ", name: "psi" },
      { char: "ω", name: "omega" },
    ],
  },
  {
    name: "Greek Uppercase",
    symbols: [
      { char: "Γ", name: "Gamma" },
      { char: "Δ", name: "Delta" },
      { char: "Θ", name: "Theta" },
      { char: "Λ", name: "Lambda" },
      { char: "Ξ", name: "Xi" },
      { char: "Π", name: "Pi" },
      { char: "Σ", name: "Sigma" },
      { char: "Φ", name: "Phi" },
      { char: "Ψ", name: "Psi" },
      { char: "Ω", name: "Omega" },
    ],
  },
  {
    name: "Math Operators",
    symbols: [
      { char: "±", name: "plus-minus" },
      { char: "×", name: "times" },
      { char: "÷", name: "divide" },
      { char: "∑", name: "sum" },
      { char: "∏", name: "product" },
      { char: "∫", name: "integral" },
      { char: "∂", name: "partial" },
      { char: "∇", name: "nabla" },
      { char: "√", name: "sqrt" },
      { char: "∞", name: "infinity" },
      { char: "≈", name: "approx" },
      { char: "≠", name: "not equal" },
      { char: "≤", name: "less or equal" },
      { char: "≥", name: "greater or equal" },
      { char: "∈", name: "element of" },
      { char: "∉", name: "not element" },
      { char: "⊂", name: "subset" },
      { char: "⊃", name: "superset" },
      { char: "∪", name: "union" },
      { char: "∩", name: "intersection" },
      { char: "∧", name: "and" },
      { char: "∨", name: "or" },
      { char: "¬", name: "not" },
      { char: "∀", name: "for all" },
      { char: "∃", name: "exists" },
      { char: "∴", name: "therefore" },
      { char: "∵", name: "because" },
      { char: "→", name: "arrow right" },
      { char: "←", name: "arrow left" },
      { char: "↔", name: "arrow both" },
      { char: "⇒", name: "implies" },
      { char: "⇔", name: "iff" },
    ],
  },
];

const SymbolPicker = ({ editor }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const insertSymbol = (char) => {
    editor.chain().focus().insertContent(char).run();
  };

  // Filter symbols based on search query
  const filteredCategories = SYMBOL_CATEGORIES.map((category) => ({
    ...category,
    symbols: category.symbols.filter(
      (symbol) =>
        symbol.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        symbol.char.includes(searchQuery)
    ),
  })).filter((category) => category.symbols.length > 0);

  return (
    <div className="symbol-picker" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={isOpen ? "is-active" : ""}
        title="Insert Greek/Math Symbol"
      >
        Ω
      </button>
      {isOpen && (
        <div className="symbol-dropdown">
          <div className="symbol-search">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search symbols..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="symbol-search-input"
            />
          </div>
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <div key={category.name} className="symbol-category">
                <div className="symbol-category-name">{category.name}</div>
                <div className="symbol-grid">
                  {category.symbols.map((symbol) => (
                    <button
                      key={symbol.char}
                      onClick={() => insertSymbol(symbol.char)}
                      title={symbol.name}
                      className="symbol-button"
                    >
                      {symbol.char}
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="symbol-no-results">
              No symbols found for "{searchQuery}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const MenuBar = ({ editor }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="editor-menu">
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={editor.isActive("bold") ? "is-active" : ""}
        title="Bold"
      >
        <strong>B</strong>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={editor.isActive("italic") ? "is-active" : ""}
        title="Italic"
      >
        <em>I</em>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        className={editor.isActive("strike") ? "is-active" : ""}
        title="Strikethrough"
      >
        <s>S</s>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCode().run()}
        disabled={!editor.can().chain().focus().toggleCode().run()}
        className={editor.isActive("code") ? "is-active" : ""}
        title="Code"
      >
        {"</>"}
      </button>
      <button
        onClick={() => editor.chain().focus().toggleSuperscript().run()}
        disabled={!editor.can().chain().focus().toggleSuperscript().run()}
        className={editor.isActive("superscript") ? "is-active" : ""}
        title="Superscript"
      >
        X<sup>2</sup>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleSubscript().run()}
        disabled={!editor.can().chain().focus().toggleSubscript().run()}
        className={editor.isActive("subscript") ? "is-active" : ""}
        title="Subscript"
      >
        X<sub>2</sub>
      </button>
      <SymbolPicker editor={editor} />

      <div className="menu-divider" />

      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={editor.isActive("heading", { level: 1 }) ? "is-active" : ""}
        title="Heading 1"
      >
        H1
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={editor.isActive("heading", { level: 2 }) ? "is-active" : ""}
        title="Heading 2"
      >
        H2
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={editor.isActive("heading", { level: 3 }) ? "is-active" : ""}
        title="Heading 3"
      >
        H3
      </button>

      <div className="menu-divider" />

      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={editor.isActive("bulletList") ? "is-active" : ""}
        title="Bullet List"
      >
        • List
      </button>
      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={editor.isActive("orderedList") ? "is-active" : ""}
        title="Ordered List"
      >
        1. List
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={editor.isActive("codeBlock") ? "is-active" : ""}
        title="Code Block"
      >
        {"{ }"}
      </button>
      <button
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={editor.isActive("blockquote") ? "is-active" : ""}
        title="Quote"
      >
        "
      </button>

      <div className="menu-divider" />

      <button
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().chain().focus().undo().run()}
        title="Undo"
      >
        ↩
      </button>
      <button
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().chain().focus().redo().run()}
        title="Redo"
      >
        ↪
      </button>
    </div>
  );
};

export const RichTextEditor = ({
  content = "",
  onUpdate,
  onUpdateJSON,
  onUpdateMarkdown,
}) => {
  // Configure Turndown for HTML to Markdown conversion
  const turndown = useMemo(() => {
    const service = new TurndownService({
      headingStyle: "atx",
      codeBlockStyle: "fenced",
      bulletListMarker: "-",
    });

    // Add custom rule for mentions with user ID
    // Output format: @[Label](user:id)
    service.addRule("mention", {
      filter: (node) =>
        node.nodeName === "SPAN" && node.classList.contains("mention"),
      replacement: (content, node) => {
        const label = node.getAttribute("data-label") || content;
        const id = node.getAttribute("data-id");
        return id ? `@[${label}](user:${id})` : `@${label}`;
      },
    });

    // Add rules for superscript and subscript
    service.addRule("superscript", {
      filter: "sup",
      replacement: (content) => `^${content}^`,
    });

    service.addRule("subscript", {
      filter: "sub",
      replacement: (content) => `~${content}~`,
    });

    return service;
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Superscript,
      Subscript,
      Mention.configure({
        HTMLAttributes: {
          class: "mention",
        },
        suggestion,
        renderHTML({ options, node }) {
          return [
            "span",
            {
              ...options.HTMLAttributes,
              "data-type": "mention",
              "data-id": node.attrs.id,
              "data-label": node.attrs.label,
            },
            `@${node.attrs.label ?? node.attrs.id}`,
          ];
        },
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onUpdate?.(html);
      onUpdateJSON?.(editor.getJSON());
      onUpdateMarkdown?.(turndown.turndown(html));
    },
  });

  const [showToolbar, setShowToolbar] = useState(true);

  return (
    <div className="rich-text-editor">
      {showToolbar && <MenuBar editor={editor} />}
      <div className="editor-content-wrapper">
        <button
          className="toolbar-toggle"
          onClick={() => setShowToolbar(!showToolbar)}
          title={
            showToolbar ? "Hide formatting options" : "Show formatting options"
          }
        >
          {showToolbar ? "⊟" : "⊞"}
        </button>
        <EditorContent editor={editor} className="editor-content" />
      </div>
      <div className="editor-hint">
        💡 Type <code>@</code> to mention someone
      </div>
    </div>
  );
};
