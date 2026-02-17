import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { askCodeAssistant } from '../api/code-assistant.api';

const STARTER_FILES: Record<string, string> = {
  'main.ts': `export function sum(a: number, b: number): number {\n  return a + b;\n}\n\nconsole.log(sum(2, 3));\n`,
  'utils.ts': `export const formatDate = (iso: string) => new Date(iso).toLocaleString();\n`,
  'README.md': `# Free Cursor-style Studio\n\n- Редактируйте код\n- Отправляйте запросы ИИ\n- Получайте патчи и подсказки\n`
};

interface MiniAppsViewProps {
  theme: {
    bg: string;
    text: string;
    text2: string;
    border: string;
    glass: string;
    accent: string;
    accentText: string;
    input: string;
  };
  t: (key: string) => string;
}

export const MiniAppsView = ({ theme, t }: MiniAppsViewProps) => {
  const [activeFile, setActiveFile] = useState<string>('main.ts');
  const [files, setFiles] = useState<Record<string, string>>(STARTER_FILES);
  const [language, setLanguage] = useState<string>('typescript');
  const [prompt, setPrompt] = useState<string>('Сделай рефакторинг и предложи улучшения.');
  const [assistantReply, setAssistantReply] = useState<string>('Здесь появится ответ ИИ.');
  const [loading, setLoading] = useState<boolean>(false);

  const fileList = useMemo(() => Object.keys(files), [files]);

  const onAskAssistant = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const response = await askCodeAssistant({
        prompt,
        code: files[activeFile] || '',
        language
      });

      const providerLabel = response.provider === 'ollama' ? 'Ollama' : 'Fallback';
      const warning = response.warning ? `\n\n⚠️ ${response.warning}` : '';
      setAssistantReply(`[${providerLabel}]\n\n${response.reply || 'Нет ответа от ассистента.'}${warning}`);
    } catch (error: any) {
      setAssistantReply(`Ошибка ассистента: ${error.message || 'unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const updateActiveFile = (nextContent: string) => {
    setFiles((prev) => ({
      ...prev,
      [activeFile]: nextContent
    }));
  };

  return (
    <div className={`p-4 pt-20 h-full pb-32 ${theme.bg}`}>
      <h1 className={`text-xl font-black ${theme.text} mb-4`}>{t('mini_apps.title')} • Code Studio</h1>

      <div className="grid grid-cols-1 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-2xl border ${theme.glass} ${theme.border}`}
        >
          <div className="flex flex-wrap gap-2 mb-3">
            {fileList.map((fileName) => (
              <button
                key={fileName}
                onClick={() => setActiveFile(fileName)}
                className={`text-xs px-3 py-1.5 rounded-full border ${theme.border} ${activeFile === fileName ? `${theme.accent} ${theme.accentText}` : theme.text2}`}
              >
                {fileName}
              </button>
            ))}
          </div>

          <textarea
            value={files[activeFile] || ''}
            onChange={(event) => updateActiveFile(event.target.value)}
            className={`w-full h-56 p-3 rounded-xl border text-xs font-mono ${theme.input} ${theme.border} ${theme.text}`}
            spellCheck={false}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`p-3 rounded-2xl border ${theme.glass} ${theme.border}`}
        >
          <div className="flex items-center gap-2 mb-2">
            <label className={`text-xs ${theme.text2}`}>Language</label>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className={`text-xs px-2 py-1 rounded border ${theme.input} ${theme.border} ${theme.text}`}
            >
              <option value="typescript">TypeScript</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="go">Go</option>
            </select>
          </div>

          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            className={`w-full h-24 p-3 rounded-xl border text-sm ${theme.input} ${theme.border} ${theme.text}`}
            placeholder="Опиши, что нужно сделать с кодом..."
          />

          <div className="mt-3 flex justify-end">
            <button
              onClick={onAskAssistant}
              disabled={loading}
              className={`px-4 py-2 rounded-xl text-sm font-bold disabled:opacity-60 ${theme.accent} ${theme.accentText}`}
            >
              {loading ? 'Генерация...' : 'Спросить ИИ'}
            </button>
          </div>

          <pre className={`mt-3 p-3 rounded-xl border whitespace-pre-wrap text-xs ${theme.input} ${theme.border} ${theme.text}`}>
            {assistantReply}
          </pre>
        </motion.div>
      </div>
    </div>
  );
};
