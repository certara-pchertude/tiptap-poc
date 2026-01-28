import { useState } from "react";
import { RichTextEditor } from "./components/RichTextEditor";
import "./App.css";

function App() {
  const [htmlContent, setHtmlContent] = useState("");
  const [jsonContent, setJsonContent] = useState(null);
  const [markdownContent, setMarkdownContent] = useState("");

  // Example: Save to database
  const handleSave = async () => {
    console.log("HTML to save:", htmlContent);
    console.log("JSON to save:", jsonContent);
    console.log("Markdown to save:", markdownContent);
    alert("Check console for output data!");
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Rich Text Editor</h1>
        <p>A Tiptap editor with mentions support</p>
      </header>

      <main className="app-main">
        <RichTextEditor
          content="<p>Hello! Try typing <strong>@</strong> to mention someone...</p>"
          onUpdate={setHtmlContent}
          onUpdateJSON={setJsonContent}
          onUpdateMarkdown={setMarkdownContent}
        />

        <button className="save-button" onClick={handleSave}>
          💾 Save to Database
        </button>

        <details className="output-preview">
          <summary>View HTML Output</summary>
          <pre>{htmlContent || "<p></p>"}</pre>
        </details>

        <details className="output-preview">
          <summary>View JSON Output</summary>
          <pre>{JSON.stringify(jsonContent, null, 2)}</pre>
        </details>

        <details className="output-preview">
          <summary>View Markdown Output</summary>
          <pre>{markdownContent || ""}</pre>
        </details>
      </main>
    </div>
  );
}

export default App;
