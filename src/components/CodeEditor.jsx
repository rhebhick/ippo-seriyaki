import React from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs/components/prism-core';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-java';
import 'prismjs/themes/prism-tomorrow.css'; // Dark theme

const CodeEditor = ({ code, onChange, language = 'javascript' }) => {
    return (
        <div className="rounded-xl overflow-hidden border border-white/20 shadow-inner bg-[#1e1e1e]">
            <Editor
                value={code}
                onValueChange={onChange}
                highlight={code => highlight(code, languages[language] || languages.js)}
                padding={15}
                style={{
                    fontFamily: '"Fira Code", "Fira Mono", monospace',
                    fontSize: 14,
                    backgroundColor: 'transparent',
                    minHeight: '300px'
                }}
                className="min-h-[300px]"
            />
        </div>
    );
};

export default CodeEditor;
